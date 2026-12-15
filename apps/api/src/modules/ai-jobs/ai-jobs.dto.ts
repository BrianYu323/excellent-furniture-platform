import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import type { AiJobStatus, AiJobType, Prisma } from "@prisma/client";
import { z } from "zod";

export const AI_JOBS_QUEUE_NAME = "ai-jobs";
export const MAX_AI_FILE_SIZE_BYTES = 10 * 1024 * 1024;

export interface AiJobQueuePayload {
  aiJobId: string;
}

export type AiJobDisplayStatus =
  | "QUEUED"
  | "PROCESSING"
  | "READY_FOR_REVIEW"
  | "FAILED";

/**
 * Maps internal Prisma AiJobStatus to the API displayStatus contract.
 */
export function toDisplayAiJobStatus(status: AiJobStatus): AiJobDisplayStatus {
  switch (status) {
    case "QUEUED":
      return "QUEUED";
    case "PROCESSING":
      return "PROCESSING";
    case "SUCCEEDED":
      return "READY_FOR_REVIEW";
    case "FAILED":
    case "DEAD_LETTER":
      return "FAILED";
  }
}

export const ProductDraftBodySchema = z
  .object({
    notes: z.string().trim().max(10000).optional(),
  })
  .optional()
  .transform((val) => ({
    notes: val?.notes ? val.notes : undefined,
  }));

export type ProductDraftBodyInput = z.output<typeof ProductDraftBodySchema>;

export const RfqParseBodySchema = z
  .object({
    text: z.string().trim().max(20000).optional(),
  })
  .optional()
  .transform((val) => ({
    text: val?.text ? val.text : undefined,
  }));

export type RfqParseBodyInput = z.output<typeof RfqParseBodySchema>;

export class ProductDraftBodyDto {
  @ApiPropertyOptional({
    description: "Optional staff notes describing the product",
    maxLength: 10000,
  })
  notes?: string;

  @ApiPropertyOptional({
    type: "array",
    items: { type: "string", format: "binary" },
    description: "Up to 6 product images (jpeg/png/webp) and/or 1 audio clip (<=10MB each)",
  })
  files?: unknown[];
}

export class RfqParseBodyDto {
  @ApiPropertyOptional({
    description: "Optional pasted email or RFQ text",
    maxLength: 20000,
  })
  text?: string;

  @ApiPropertyOptional({
    type: "array",
    items: { type: "string", format: "binary" },
    description: "Up to 5 RFQ files (pdf/jpeg/png/webp, <=10MB each)",
  })
  files?: unknown[];
}

export class AiJobAcceptedDto {
  @ApiProperty()
  id!: string;

  @ApiProperty({ enum: ["QUEUED", "PROCESSING", "SUCCEEDED", "FAILED", "DEAD_LETTER"] })
  status!: AiJobStatus;

  @ApiProperty({ enum: ["QUEUED", "PROCESSING", "READY_FOR_REVIEW", "FAILED"] })
  displayStatus!: AiJobDisplayStatus;
}

export class AiJobDetailDto {
  @ApiProperty()
  id!: string;

  @ApiProperty({ enum: ["PRODUCT_DRAFT_FROM_MEDIA", "RFQ_PARSE_TO_DOCUMENT"] })
  jobType!: AiJobType;

  @ApiProperty({ enum: ["QUEUED", "PROCESSING", "SUCCEEDED", "FAILED", "DEAD_LETTER"] })
  status!: AiJobStatus;

  @ApiProperty({ enum: ["QUEUED", "PROCESSING", "READY_FOR_REVIEW", "FAILED"] })
  displayStatus!: AiJobDisplayStatus;

  @ApiProperty()
  provider!: string;

  @ApiProperty()
  model!: string;

  @ApiProperty()
  attempts!: number;

  @ApiProperty()
  maxAttempts!: number;

  @ApiPropertyOptional({ nullable: true })
  parsedJson!: Prisma.JsonValue | null;

  @ApiPropertyOptional({ nullable: true })
  errorMessage!: string | null;

  @ApiProperty()
  createdAt!: Date;

  @ApiPropertyOptional({ nullable: true })
  startedAt!: Date | null;

  @ApiPropertyOptional({ nullable: true })
  completedAt!: Date | null;
}
