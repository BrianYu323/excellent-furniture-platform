import { GoogleGenAI, type Part } from "@google/genai";
import { Logger } from "@nestjs/common";
import type {
  AiAudioPart,
  AiGenerateJsonInput,
  AiProvider,
} from "./ai-provider.interface";

export const DEFAULT_GEMINI_FALLBACK_MODELS = [
  "gemini-3.8-flash",
  "gemini-3.6-flash",
  "gemini-4-hydrogen",
  "gemini-3.1-flash-lite",
] as const;

export interface GeminiProviderConfig {
  geminiApiKey?: string;
  geminiModel: string;
  geminiFallbackModels?: string[];
  groqApiKey?: string;
  groqWhisperModel: string;
  groqWhisperLanguage?: string;
}

const GROQ_TRANSCRIPTION_URL = "https://api.groq.com/openai/v1/audio/transcriptions";
const GROQ_DEFAULT_PROMPT = "Hong Kong Cantonese office furniture";

function extractErrorTextAndStatus(err: unknown): { status?: number; text: string } {
  let status: number | undefined;
  if (err && typeof err === "object") {
    const record = err as Record<string, unknown>;
    if (typeof record.status === "number") {
      status = record.status;
    } else if (typeof record.code === "number") {
      status = record.code;
    }
  }
  const text = err instanceof Error ? err.message : String(err);
  return { status, text };
}

function isInvalidAuthError(err: unknown): boolean {
  const { status, text } = extractErrorTextAndStatus(err);
  if (status === 401) {
    return true;
  }
  return (
    text.includes("API_KEY_INVALID") ||
    text.includes("API key not valid") ||
    text.includes("UNAUTHENTICATED")
  );
}

function isTransientGeminiError(err: unknown): boolean {
  const { status, text } = extractErrorTextAndStatus(err);
  if (status !== undefined && [429, 500, 502, 503, 504].includes(status)) {
    return true;
  }
  const lower = text.toLowerCase();
  return (
    /"code"\s*:\s*(429|500|502|503|504)/.test(text) ||
    text.includes("UNAVAILABLE") ||
    text.includes("RESOURCE_EXHAUSTED") ||
    text.includes("DEADLINE_EXCEEDED") ||
    text.includes("INTERNAL") ||
    lower.includes("high demand") ||
    lower.includes("overloaded") ||
    lower.includes("try again later") ||
    lower.includes("fetch failed") ||
    lower.includes("econnreset") ||
    lower.includes("etimedout")
  );
}

function isSkippableModelError(err: unknown): boolean {
  const { status, text } = extractErrorTextAndStatus(err);
  if (status === 404) {
    return true;
  }
  const lower = text.toLowerCase();
  return (
    /"code"\s*:\s*404/.test(text) ||
    text.includes("NOT_FOUND") ||
    lower.includes("no longer available") ||
    lower.includes("is not found for api version")
  );
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Cloud-free AI provider backed by Google Gemini for multimodal JSON extraction
 * and Groq Whisper for audio transcription.
 */
export class GeminiProvider implements AiProvider {
  readonly providerName = "gemini";
  private readonly logger = new Logger(GeminiProvider.name);

  constructor(private readonly config: GeminiProviderConfig) {}

  getModelForMedia(_hasImages: boolean): string {
    return this.config.geminiModel;
  }

  async generateJson(
    input: AiGenerateJsonInput,
  ): Promise<{ rawText: string; usedModel?: string }> {
    const apiKey = this.config.geminiApiKey?.trim();
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY not configured for AI_MODE=cloud_free");
    }

    const ai = new GoogleGenAI({ apiKey });
    const parts: Part[] = [
      ...input.media.map((item) => ({
        inlineData: {
          mimeType: item.mimeType,
          data: item.data.toString("base64"),
        },
      })),
      { text: input.prompt },
    ];

    const rawFallbacks =
      this.config.geminiFallbackModels ?? [...DEFAULT_GEMINI_FALLBACK_MODELS];
    const candidateModels = Array.from(
      new Set(
        [this.config.geminiModel, ...rawFallbacks]
          .map((m) => m.trim())
          .filter(Boolean),
      ),
    );

    const primaryDelaysMs = [1500, 3500];
    let sawTransientOverload = false;
    let lastError: unknown;

    for (let modelIndex = 0; modelIndex < candidateModels.length; modelIndex += 1) {
      const candidateModel = candidateModels[modelIndex]!;
      const maxTriesForModel = modelIndex === 0 ? 3 : 2;

      for (let tryIndex = 0; tryIndex < maxTriesForModel; tryIndex += 1) {
        try {
          const response = await ai.models.generateContent({
            model: candidateModel,
            contents: [{ role: "user", parts }],
            config: {
              systemInstruction: input.system,
              responseMimeType: "application/json",
              temperature: 0,
            },
          });

          const rawText = response.text ?? "";
          if (!rawText.trim()) {
            throw new Error("Gemini returned an empty response");
          }

          return { rawText, usedModel: candidateModel };
        } catch (err: unknown) {
          if (isInvalidAuthError(err)) {
            throw err;
          }

          if (isTransientGeminiError(err)) {
            sawTransientOverload = true;
            lastError = err;

            if (tryIndex + 1 < maxTriesForModel) {
              const baseDelay =
                modelIndex === 0 ? (primaryDelaysMs[tryIndex] ?? 3500) : 2000;
              const jitter = Math.floor(Math.random() * 401);
              const delayMs = baseDelay + jitter;
              this.logger.warn(
                `Gemini model "${candidateModel}" transient overload/error (try ${tryIndex + 1}/${maxTriesForModel}), retrying in ${delayMs}ms...`,
              );
              await sleep(delayMs);
              continue;
            }

            this.logger.warn(
              `Gemini model "${candidateModel}" remained unavailable after ${maxTriesForModel} tries; falling back to next model if available`,
            );
            break;
          }

          if (isSkippableModelError(err)) {
            lastError = err;
            this.logger.warn(
              `Gemini model "${candidateModel}" returned 404/unavailable; skipping to next fallback model`,
            );
            break;
          }

          if (modelIndex > 0) {
            lastError = err;
            break;
          }

          throw err;
        }
      }
    }

    if (sawTransientOverload) {
      const { text: lastErrorText } = extractErrorTextAndStatus(lastError);
      throw new Error(
        `Gemini 伺服器目前繁忙 (503 High Demand)，系統已自動重試並嘗試切換備用模型仍暫時無回應，請稍候十數秒再按「重新嘗試」。原始錯誤：${lastErrorText}`,
      );
    }

    throw lastError;
  }

  async transcribe(audio: AiAudioPart): Promise<string> {
    const apiKey = this.config.groqApiKey?.trim();
    if (!apiKey) {
      throw new Error("GROQ_API_KEY not configured for audio transcription in AI_MODE=cloud_free");
    }

    const formData = new FormData();
    const audioBlob = new Blob([new Uint8Array(audio.data)], {
      type: audio.mimeType,
    });

    formData.append("file", audioBlob, audio.filename || "audio.webm");
    formData.append("model", this.config.groqWhisperModel);
    if (this.config.groqWhisperLanguage?.trim()) {
      formData.append("language", this.config.groqWhisperLanguage.trim());
    }
    formData.append("prompt", GROQ_DEFAULT_PROMPT);

    const response = await fetch(GROQ_TRANSCRIPTION_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(
        `Groq audio transcription failed (${response.status}): ${errorBody || response.statusText}`,
      );
    }

    const payload = (await response.json()) as { text?: unknown };
    if (typeof payload.text !== "string") {
      throw new Error("Groq audio transcription response did not contain a text field");
    }

    return payload.text.trim();
  }
}
