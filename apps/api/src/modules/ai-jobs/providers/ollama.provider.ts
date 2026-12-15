import type { AiGenerateJsonInput, AiProvider } from "./ai-provider.interface";

export interface OllamaProviderConfig {
  baseUrl: string;
  visionModel?: string;
  textModel?: string;
}

/**
 * Local Ollama provider for text and image-only JSON generation.
 * PDFs and audio inputs are intentionally unsupported in local_ollama mode.
 */
export class OllamaProvider implements AiProvider {
  readonly providerName = "ollama";
  private readonly baseUrl: string;

  constructor(private readonly config: OllamaProviderConfig) {
    this.baseUrl = config.baseUrl.replace(/\/+$/, "");
  }

  getModelForMedia(hasImages: boolean): string {
    if (hasImages) {
      return this.config.visionModel?.trim() || "unconfigured-ollama-vision-model";
    }
    return this.config.textModel?.trim() || "unconfigured-ollama-text-model";
  }

  async generateJson(input: AiGenerateJsonInput): Promise<{ rawText: string }> {
    const hasUnsupportedMedia = input.media.some(
      (item) =>
        item.mimeType === "application/pdf" || item.mimeType.startsWith("audio/"),
    );
    if (hasUnsupportedMedia) {
      throw new Error(
        "PDF and audio inputs are unsupported in AI_MODE=local_ollama",
      );
    }

    const imagesBase64 = input.media
      .filter((item) => item.mimeType.startsWith("image/"))
      .map((item) => item.data.toString("base64"));

    const hasImages = imagesBase64.length > 0;
    const model = hasImages
      ? this.config.visionModel?.trim()
      : this.config.textModel?.trim();

    if (!model) {
      throw new Error(
        `${hasImages ? "OLLAMA_VISION_MODEL" : "OLLAMA_TEXT_MODEL"} not configured for AI_MODE=local_ollama`,
      );
    }

    const response = await fetch(`${this.baseUrl}/api/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: input.system },
          {
            role: "user",
            content: input.prompt,
            ...(imagesBase64.length > 0 ? { images: imagesBase64 } : {}),
          },
        ],
        format: "json",
        stream: false,
        options: {
          temperature: 0,
        },
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(
        `Ollama request failed (${response.status}): ${errorBody || response.statusText}`,
      );
    }

    const payload = (await response.json()) as {
      message?: { content?: unknown };
    };
    const rawText =
      typeof payload.message?.content === "string" ? payload.message.content : "";

    if (!rawText.trim()) {
      throw new Error("Ollama returned an empty response");
    }

    return { rawText };
  }
}
