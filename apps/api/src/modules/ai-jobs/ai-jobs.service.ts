import { randomUUID } from "node:crypto";
import { extname } from "node:path";
import { InjectQueue } from "@nestjs/bullmq";
import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
  ServiceUnavailableException,
} from "@nestjs/common";
import type { AiJobType } from "@prisma/client";
import type { Queue } from "bullmq";
import type { AuthUser } from "../../common/auth/jwt-payload";
import { PrismaService } from "../../prisma/prisma.service";
import { StorageService } from "../../storage/storage.service";
import {
  AI_JOBS_QUEUE_NAME,
  type AiJobAcceptedDto,
  type AiJobDetailDto,
  type AiJobQueuePayload,
  MAX_AI_FILE_SIZE_BYTES,
  toDisplayAiJobStatus,
} from "./ai-jobs.dto";
import { AiProviderFactory } from "./providers/ai-provider.factory";

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const ALLOWED_RFQ_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const MIME_TO_EXTENSION: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
  "audio/mpeg": "mp3",
  "audio/mp3": "mp3",
  "audio/mp4": "m4a",
  "audio/x-m4a": "m4a",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
  "audio/webm": "webm",
  "audio/ogg": "ogg",
  "audio/aac": "aac",
  "audio/flac": "flac",
  "audio/3gpp": "3gp",
  "audio/amr": "amr",
};

const REDIS_READY_TIMEOUT_MS = 3000;

function resolveExtension(file: Express.Multer.File): string {
  const mapped = MIME_TO_EXTENSION[file.mimetype.toLowerCase()];
  if (mapped) {
    return mapped;
  }
  const rawExt = extname(file.originalname || "").replace(/^\./, "").toLowerCase();
  if (/^[a-z0-9]{1,8}$/.test(rawExt)) {
    return rawExt;
  }
  return "bin";
}

function validateFileSize(files: Express.Multer.File[]): void {
  for (const file of files) {
    if (!file.buffer || file.size <= 0) {
      throw new BadRequestException(
        `Uploaded file "${file.originalname || "unnamed"}" is empty`,
      );
    }
    if (file.size > MAX_AI_FILE_SIZE_BYTES) {
      throw new BadRequestException(
        `File "${file.originalname || "unnamed"}" exceeds the 10MB limit`,
      );
    }
  }
}

/**
 * Coordinates AI job creation, media upload, BullMQ enqueueing, and status retrieval.
 */
@Injectable()
export class AiJobsService implements OnModuleInit {
  private readonly logger = new Logger(AiJobsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    private readonly aiProviderFactory: AiProviderFactory,
    @InjectQueue(AI_JOBS_QUEUE_NAME)
    private readonly aiJobsQueue: Queue<AiJobQueuePayload>,
  ) {}

  onModuleInit(): void {
    // Attach an error handler so Redis connection failures never crash the API process.
    this.aiJobsQueue.on("error", (err: Error) => {
      this.logger.warn(`BullMQ queue error (${AI_JOBS_QUEUE_NAME}): ${err.message}`);
    });
  }

  async createProductDraftJob(
    user: AuthUser,
    files: Express.Multer.File[],
    notes?: string,
  ): Promise<AiJobAcceptedDto> {
    validateFileSize(files);

    let imageCount = 0;
    let audioCount = 0;

    for (const file of files) {
      const mime = file.mimetype.toLowerCase();
      if (ALLOWED_IMAGE_MIME_TYPES.has(mime)) {
        imageCount += 1;
      } else if (mime.startsWith("audio/")) {
        audioCount += 1;
      } else {
        throw new BadRequestException(
          `Unsupported file type "${file.mimetype}". Allowed types: image/jpeg, image/png, image/webp, audio/*`,
        );
      }
    }

    if (imageCount > 6) {
      throw new BadRequestException("At most 6 images are allowed for product-draft");
    }
    if (audioCount > 1) {
      throw new BadRequestException("At most 1 audio file is allowed for product-draft");
    }

    const trimmedNotes = notes?.trim() || undefined;
    if (files.length === 0 && !trimmedNotes) {
      throw new BadRequestException(
        "At least one image/audio file or non-empty notes is required",
      );
    }

    return this.createAndEnqueueJob({
      jobType: "PRODUCT_DRAFT_FROM_MEDIA",
      userId: user.sub,
      inputText: trimmedNotes ?? null,
      files,
      hasImages: imageCount > 0,
    });
  }

  async createRfqParseJob(
    user: AuthUser,
    files: Express.Multer.File[],
    text?: string,
  ): Promise<AiJobAcceptedDto> {
    validateFileSize(files);

    if (files.length > 5) {
      throw new BadRequestException("At most 5 files are allowed for rfq-parse");
    }

    let hasImages = false;
    for (const file of files) {
      const mime = file.mimetype.toLowerCase();
      if (!ALLOWED_RFQ_MIME_TYPES.has(mime)) {
        throw new BadRequestException(
          `Unsupported file type "${file.mimetype}". Allowed types: application/pdf, image/jpeg, image/png, image/webp`,
        );
      }
      if (mime.startsWith("image/")) {
        hasImages = true;
      }
    }

    const trimmedText = text?.trim() || undefined;
    if (files.length === 0 && !trimmedText) {
      throw new BadRequestException(
        "At least one PDF/image file or non-empty text is required",
      );
    }

    return this.createAndEnqueueJob({
      jobType: "RFQ_PARSE_TO_DOCUMENT",
      userId: user.sub,
      inputText: trimmedText ?? null,
      files,
      hasImages,
    });
  }

  async getJobById(id: string): Promise<AiJobDetailDto> {
    const job = await this.prisma.aiJob.findUnique({
      where: { id },
    });

    if (!job) {
      throw new NotFoundException(`AI job "${id}" not found`);
    }

    return {
      id: job.id,
      jobType: job.jobType,
      status: job.status,
      displayStatus: toDisplayAiJobStatus(job.status),
      provider: job.provider,
      model: job.model,
      attempts: job.attempts,
      maxAttempts: job.maxAttempts,
      parsedJson: job.parsedJson,
      errorMessage: job.errorMessage,
      createdAt: job.createdAt,
      startedAt: job.startedAt,
      completedAt: job.completedAt,
    };
  }

  private async createAndEnqueueJob(params: {
    jobType: AiJobType;
    userId: string;
    inputText: string | null;
    files: Express.Multer.File[];
    hasImages: boolean;
  }): Promise<AiJobAcceptedDto> {
    const provider = this.aiProviderFactory.getProvider();
    const jobId = randomUUID();
    const uploadedKeys: string[] = [];

    if (params.files.length > 0) {
      if (!this.storage.isConfigured()) {
        throw new ServiceUnavailableException(
          "Object storage is not configured for AI media uploads",
        );
      }

      try {
        for (const file of params.files) {
          const ext = resolveExtension(file);
          const key = `ai-jobs/${jobId}/${randomUUID()}.${ext}`;
          await this.storage.uploadBuffer(key, file.buffer, file.mimetype);
          uploadedKeys.push(key);
        }
      } catch (err: unknown) {
        await this.cleanupUploadedKeys(uploadedKeys);
        const message = err instanceof Error ? err.message : String(err);
        this.logger.error(`Failed to upload AI job media: ${message}`);
        throw new ServiceUnavailableException(
          "Failed to upload media to object storage",
        );
      }
    }

    const aiJob = await this.prisma.aiJob.create({
      data: {
        id: jobId,
        jobType: params.jobType,
        status: "QUEUED",
        provider: provider.providerName,
        model: provider.getModelForMedia(params.hasImages),
        attempts: 0,
        maxAttempts: 3,
        inputText: params.inputText,
        inputMediaKeys: uploadedKeys,
        createdById: params.userId,
      },
    });

    try {
      await this.enqueueWithTimeout(aiJob.id);
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to enqueue AI job";

      await this.prisma.aiJob.update({
        where: { id: aiJob.id },
        data: {
          status: "FAILED",
          errorMessage,
          completedAt: new Date(),
        },
      });

      this.logger.error(`Failed to enqueue AI job ${aiJob.id}: ${errorMessage}`);
      throw new ServiceUnavailableException(
        "AI job queue is unavailable; job marked as FAILED",
      );
    }

    return {
      id: aiJob.id,
      status: aiJob.status,
      displayStatus: toDisplayAiJobStatus(aiJob.status),
    };
  }

  private async enqueueWithTimeout(aiJobId: string): Promise<void> {
    let timeoutHandle: ReturnType<typeof setTimeout> | undefined;

    try {
      await Promise.race([
        this.aiJobsQueue.waitUntilReady(),
        new Promise<never>((_resolve, reject) => {
          timeoutHandle = setTimeout(() => {
            reject(
              new Error(
                `Redis queue connection timed out after ${REDIS_READY_TIMEOUT_MS}ms`,
              ),
            );
          }, REDIS_READY_TIMEOUT_MS);
        }),
      ]);

      await this.aiJobsQueue.add(
        "process-ai-job",
        { aiJobId },
        {
          attempts: 1,
          removeOnComplete: true,
          removeOnFail: 100,
        },
      );
    } finally {
      if (timeoutHandle) {
        clearTimeout(timeoutHandle);
      }
    }
  }

  private async cleanupUploadedKeys(keys: string[]): Promise<void> {
    for (const key of keys) {
      try {
        await this.storage.deleteObject(key);
      } catch {
        // Best-effort cleanup only.
      }
    }
  }
}
