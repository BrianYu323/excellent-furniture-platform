import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { AiProvider } from "./ai-provider.interface";
import { GeminiProvider } from "./gemini.provider";
import { MockProvider } from "./mock.provider";
import { OllamaProvider } from "./ollama.provider";

export type AiMode = "cloud_free" | "local_ollama" | "mock";

/**
 * Resolves the active AiProvider according to AI_MODE without touching the network at boot.
 */
@Injectable()
export class AiProviderFactory {
  constructor(private readonly configService: ConfigService) {}

  private getEnv(key: string): string | undefined {
    const val = this.configService.get<string>(key) ?? process.env[key];
    const trimmed = val?.trim();
    return trimmed ? trimmed : undefined;
  }

  getAiMode(): AiMode {
    const rawMode = (this.getEnv("AI_MODE") ?? "cloud_free").toLowerCase();
    if (
      rawMode === "cloud_free" ||
      rawMode === "local_ollama" ||
      rawMode === "mock"
    ) {
      return rawMode;
    }
    throw new Error(
      `Unsupported AI_MODE "${rawMode}". Expected one of: cloud_free, local_ollama, mock`,
    );
  }

  getProvider(): AiProvider {
    const mode = this.getAiMode();

    switch (mode) {
      case "cloud_free": {
        const rawFallbackModels = this.getEnv("GEMINI_FALLBACK_MODELS");
        const geminiFallbackModels = rawFallbackModels
          ? rawFallbackModels
              .split(",")
              .map((m) => m.trim())
              .filter(Boolean)
          : undefined;

        return new GeminiProvider({
          geminiApiKey: this.getEnv("GEMINI_API_KEY"),
          geminiModel: this.getEnv("GEMINI_MODEL") ?? "gemini-3.5-flash-lite",
          geminiFallbackModels,
          groqApiKey: this.getEnv("GROQ_API_KEY"),
          groqWhisperModel: this.getEnv("GROQ_WHISPER_MODEL") ?? "whisper-large-v3",
          groqWhisperLanguage: this.getEnv("GROQ_WHISPER_LANGUAGE"),
        });
      }

      case "local_ollama":
        return new OllamaProvider({
          baseUrl: this.getEnv("OLLAMA_BASE_URL") ?? "http://localhost:11434",
          visionModel: this.getEnv("OLLAMA_VISION_MODEL"),
          textModel: this.getEnv("OLLAMA_TEXT_MODEL"),
        });

      case "mock":
        return new MockProvider();
    }
  }
}
