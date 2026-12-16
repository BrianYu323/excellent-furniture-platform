export interface AiMediaPart {
  mimeType: string;
  data: Buffer;
}

export interface AiGenerateJsonInput {
  system: string;
  prompt: string;
  media: AiMediaPart[];
}

export interface AiAudioPart {
  mimeType: string;
  filename?: string;
  data: Buffer;
}

/**
 * Contract for multimodal JSON generation and optional audio transcription providers.
 */
export interface AiProvider {
  readonly providerName: string;
  getModelForMedia(hasImages: boolean): string;
  generateJson(
    input: AiGenerateJsonInput,
  ): Promise<{ rawText: string; usedModel?: string }>;
  transcribe?(audio: AiAudioPart): Promise<string>;
}
