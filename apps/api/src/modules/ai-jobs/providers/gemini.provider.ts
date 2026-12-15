import { GoogleGenAI, type Part } from "@google/genai";
import type {
  AiAudioPart,
  AiGenerateJsonInput,
  AiProvider,
} from "./ai-provider.interface";

export interface GeminiProviderConfig {
  geminiApiKey?: string;
  geminiModel: string;
  groqApiKey?: string;
  groqWhisperModel: string;
  groqWhisperLanguage?: string;
}

const GROQ_TRANSCRIPTION_URL = "https://api.groq.com/openai/v1/audio/transcriptions";
const GROQ_DEFAULT_PROMPT = "Hong Kong Cantonese office furniture";

/**
 * Cloud-free AI provider backed by Google Gemini for multimodal JSON extraction
 * and Groq Whisper for audio transcription.
 */
export class GeminiProvider implements AiProvider {
  readonly providerName = "gemini";

  constructor(private readonly config: GeminiProviderConfig) {}

  getModelForMedia(_hasImages: boolean): string {
    return this.config.geminiModel;
  }

  async generateJson(input: AiGenerateJsonInput): Promise<{ rawText: string }> {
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

    const response = await ai.models.generateContent({
      model: this.config.geminiModel,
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

    return { rawText };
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
