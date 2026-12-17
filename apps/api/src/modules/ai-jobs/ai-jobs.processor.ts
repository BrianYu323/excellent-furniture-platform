import { basename, extname } from "node:path";
import { OnWorkerEvent, Processor, WorkerHost } from "@nestjs/bullmq";
import { Logger } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import {
  AiProductDraftOutputSchema,
  AiRfqDraftOutputSchema,
} from "@repo/shared";
import type { Job } from "bullmq";
import { PrismaService } from "../../prisma/prisma.service";
import { StorageService } from "../../storage/storage.service";
import { AI_JOBS_QUEUE_NAME, type AiJobQueuePayload } from "./ai-jobs.dto";
import {
  buildProductDraftPrompt,
  buildRfqParsePrompt,
  buildValidationRetryPrompt,
  parseAndValidateAiJson,
} from "./ai-json";
import { AiProviderFactory } from "./providers/ai-provider.factory";
import type { AiMediaPart } from "./providers/ai-provider.interface";

const EXTENSION_TO_MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".pdf": "application/pdf",
  ".mp3": "audio/mpeg",
  ".m4a": "audio/mp4",
  ".wav": "audio/wav",
  ".webm": "audio/webm",
  ".ogg": "audio/ogg",
  ".aac": "audio/aac",
  ".flac": "audio/flac",
  ".3gp": "audio/3gpp",
  ".amr": "audio/amr",
};

function inferMimeTypeFromKey(key: string): string {
  const ext = extname(key).toLowerCase();
  return EXTENSION_TO_MIME[ext] ?? "application/octet-stream";
}

/**
 * BullMQ worker processing asynchronous AI product-draft and RFQ-parse jobs.
 */
@Processor(AI_JOBS_QUEUE_NAME, {
  concurrency: Number(process.env.AI_WORKER_CONCURRENCY ?? 2) || 2,
})
export class AiJobsProcessor extends WorkerHost {
  private readonly logger = new Logger(AiJobsProcessor.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    private readonly aiProviderFactory: AiProviderFactory,
  ) {
    super();
  }

  @OnWorkerEvent("error")
  onWorkerError(err: Error): void {
    this.logger.warn(`BullMQ worker error (${AI_JOBS_QUEUE_NAME}): ${err.message}`);
  }

  async process(job: Job<AiJobQueuePayload>): Promise<void> {
    const aiJobId = job.data?.aiJobId;
    if (!aiJobId) {
      this.logger.warn(`Received BullMQ job ${job.id ?? "unknown"} without aiJobId`);
      return;
    }

    const aiJob = await this.prisma.aiJob.findUnique({
      where: { id: aiJobId },
    });
    if (!aiJob) {
      this.logger.warn(`AiJob "${aiJobId}" not found; skipping`);
      return;
    }

    await this.prisma.aiJob.update({
      where: { id: aiJobId },
      data: {
        status: "PROCESSING",
        startedAt: new Date(),
        errorMessage: null,
      },
    });

    try {
      const provider = this.aiProviderFactory.getProvider();

      const nonAudioMedia: AiMediaPart[] = [];
      const audioFiles: Array<{ mimeType: string; filename: string; data: Buffer }> = [];

      for (const key of aiJob.inputMediaKeys) {
        const buffer = await this.storage.getObjectBuffer(key);
        const mimeType = inferMimeTypeFromKey(key);
        if (mimeType.startsWith("audio/")) {
          audioFiles.push({
            mimeType,
            filename: basename(key),
            data: buffer,
          });
        } else {
          nonAudioMedia.push({ mimeType, data: buffer });
        }
      }

      let transcript: string | null = null;
      if (audioFiles.length > 0) {
        if (!provider.transcribe) {
          throw new Error(
            `Audio inputs are unsupported by provider "${provider.providerName}"`,
          );
        }
        const parts: string[] = [];
        for (const audio of audioFiles) {
          const text = await provider.transcribe(audio);
          if (text) {
            parts.push(text);
          }
        }
        transcript = parts.length > 0 ? parts.join("\n") : null;
      }

      const isProductDraft = aiJob.jobType === "PRODUCT_DRAFT_FROM_MEDIA";
      let existingCategories: string[] = [];
      if (isProductDraft) {
        const managedRows = await this.prisma.productCategory.findMany({
          select: { name: true },
          orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        });
        if (managedRows.length > 0) {
          existingCategories = managedRows.map((r) => r.name);
        } else {
          const fallbackRows = await this.prisma.product.findMany({
            distinct: ["category"],
            select: { category: true },
            orderBy: { category: "asc" },
          });
          existingCategories = fallbackRows.map((r) => r.category);
        }
      }

      const { system, prompt: basePrompt } = isProductDraft
        ? buildProductDraftPrompt(aiJob.inputText, transcript, existingCategories)
        : buildRfqParsePrompt(aiJob.inputText, transcript);

      const maxCalls = Math.max(1, aiJob.maxAttempts || 3);
      let currentPrompt = basePrompt;
      let lastValidationError = "Unknown validation failure";

      for (let callIndex = 0; callIndex < maxCalls; callIndex += 1) {
        await this.prisma.aiJob.update({
          where: { id: aiJobId },
          data: {
            attempts: { increment: 1 },
          },
        });

        const { rawText, usedModel } = await provider.generateJson({
          system,
          prompt: currentPrompt,
          media: nonAudioMedia,
        });

        await this.prisma.aiJob.update({
          where: { id: aiJobId },
          data: {
            rawOutput: rawText,
            ...(usedModel ? { model: usedModel } : {}),
          },
        });

        const validation = isProductDraft
          ? parseAndValidateAiJson(rawText, AiProductDraftOutputSchema)
          : parseAndValidateAiJson(rawText, AiRfqDraftOutputSchema);

        if (validation.success) {
          await this.prisma.aiJob.update({
            where: { id: aiJobId },
            data: {
              status: "SUCCEEDED",
              parsedJson: validation.data as unknown as Prisma.InputJsonValue,
              completedAt: new Date(),
              errorMessage: null,
            },
          });
          return;
        }

        lastValidationError = validation.errorSummary;
        currentPrompt = buildValidationRetryPrompt(
          basePrompt,
          validation.errorSummary,
        );
      }

      throw new Error(
        `AI output failed schema validation after ${maxCalls} attempts: ${lastValidationError}`,
      );
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      this.logger.error(`AiJob ${aiJobId} failed: ${errorMessage}`);

      await this.prisma.aiJob.update({
        where: { id: aiJobId },
        data: {
          status: "FAILED",
          errorMessage,
          completedAt: new Date(),
        },
      });
    }
  }
}
