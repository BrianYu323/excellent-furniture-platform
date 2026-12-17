import type { ZodType, ZodTypeDef } from "zod";

export type AiJsonValidationResult<T> =
  | {
      success: true;
      data: T;
      cleanedText: string;
    }
  | {
      success: false;
      errorSummary: string;
      cleanedText: string;
    };

/**
 * Strips surrounding markdown code fences (e.g. ```json ... ```) from LLM output.
 */
export function stripMarkdownCodeFences(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) {
    return "";
  }

  if (trimmed.startsWith("```")) {
    const withoutOpening = trimmed.replace(/^```[a-zA-Z0-9_-]*\r?\n?/, "");
    return withoutOpening.replace(/\r?\n?```$/, "").trim();
  }

  const fencedMatch = trimmed.match(/```(?:json)?\s*\r?\n?([\s\S]*?)\r?\n?```/i);
  if (fencedMatch && fencedMatch[1]) {
    return fencedMatch[1].trim();
  }

  return trimmed;
}

/**
 * Parses model text as JSON and validates it against a Zod schema.
 * Returns structured validation issues suitable for a corrective retry prompt.
 */
export function parseAndValidateAiJson<TOutput, TDef extends ZodTypeDef = ZodTypeDef, TInput = TOutput>(
  rawText: string,
  schema: ZodType<TOutput, TDef, TInput>,
): AiJsonValidationResult<TOutput> {
  const cleanedText = stripMarkdownCodeFences(rawText);

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleanedText);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Invalid JSON syntax";
    return {
      success: false,
      errorSummary: JSON.stringify([{ path: [], message: `JSON.parse error: ${message}` }]),
      cleanedText,
    };
  }

  const validation = schema.safeParse(parsed);
  if (!validation.success) {
    const issues = validation.error.issues.map((issue) => ({
      path: issue.path,
      message: issue.message,
      code: issue.code,
    }));
    return {
      success: false,
      errorSummary: JSON.stringify(issues),
      cleanedText,
    };
  }

  return {
    success: true,
    data: validation.data,
    cleanedText,
  };
}

/**
 * Appends structured Zod/JSON validation feedback for a retry attempt.
 */
export function buildValidationRetryPrompt(
  basePrompt: string,
  issuesJson: string,
): string {
  return `${basePrompt}\n\nYour previous output failed validation: ${issuesJson}. Return only corrected JSON.`;
}

/**
 * Builds the system and user prompts for product draft extraction from media/notes.
 */
export function buildProductDraftPrompt(
  notes?: string | null,
  transcript?: string | null,
  existingCategories?: string[],
): { system: string; prompt: string } {
  const cleanedCategories = (existingCategories ?? [])
    .map((c) => c.trim())
    .filter(Boolean);
  const categoryRule =
    cleanedCategories.length > 0
      ? `- Prefer selecting "category" from this existing managed category list whenever applicable: ${cleanedCategories.join(", ")}.`
      : null;

  const system = [
    "You are a B2B office furniture catalog assistant for Excellent Office Furniture Limited in Hong Kong.",
    "Extract structured product draft metadata from the supplied images, voice transcript, and/or staff notes.",
    "STRICT RULES:",
    "- NEVER output prices, unit prices, costs, discounts, totals, currency amounts, or document numbers.",
    "- NEVER invent dimensions or materials that are not supported by the inputs; record unknowns in missingDetails.",
    ...(categoryRule ? [categoryRule] : []),
    "- Output ONLY a single valid JSON object matching the exact schema below (no markdown fences, no prose).",
    "",
    "Required JSON schema (AiProductDraftOutput):",
    "{",
    '  "titleEn": string (non-empty English product title),',
    '  "titleZh": string | null (Traditional Chinese title if known/applicable, else null),',
    '  "category": string (non-empty category e.g. "Office Chairs", "Office Desks", "Workstations", "Storage Cabinets", "Meeting Tables", "Partitions", "Accessories"),',
    '  "descriptionEn": string (non-empty concise English specification),',
    '  "descriptionZh": string | null (Traditional Chinese specification or null),',
    '  "dimensionsText": string | null (e.g. "1200W x 600D x 750H mm", or null),',
    '  "materials": string[] (non-empty strings, [] if unknown),',
    '  "colors": string[] (non-empty strings, [] if unknown),',
    '  "suggestedUnit": string (non-empty unit, default "no."),',
    '  "suggestedSkuPrefix": string | null (short uppercase prefix like "CHR", "DSK", or null),',
    '  "tags": string[] (non-empty search tags, [] if none),',
    '  "confidence": number (between 0 and 1),',
    '  "missingDetails": string[] (missing specs staff should verify, [] if complete)',
    "}",
  ].join("\n");

  const sections: string[] = [
    "Analyze the provided product media and text to produce an AiProductDraftOutput JSON object.",
  ];
  if (notes?.trim()) {
    sections.push(`Staff notes:\n${notes.trim()}`);
  }
  if (transcript?.trim()) {
    sections.push(`Audio transcript:\n${transcript.trim()}`);
  }
  if (!notes?.trim() && !transcript?.trim()) {
    sections.push("No text notes or audio transcript were provided; rely on the attached media.");
  }

  return {
    system,
    prompt: sections.join("\n\n"),
  };
}

/**
 * Builds the system and user prompts for RFQ parsing into structured draft line items.
 */
export function buildRfqParsePrompt(
  text?: string | null,
  transcript?: string | null,
): { system: string; prompt: string } {
  const system = [
    "You are a B2B office furniture quotation intake assistant for Excellent Office Furniture Limited in Hong Kong.",
    "Extract customer details and requested line items from the supplied RFQ PDFs, images, and/or text.",
    "STRICT RULES:",
    "- NEVER output prices, unit prices, discounts, totals, subtotals, currency amounts, or document numbers (such as SQ, INV, or REC numbers).",
    "- Use itemType \"PRODUCT\" for physical furniture items, \"SERVICE\" for delivery/installation/disposal/reconfiguration work, and \"NOTE\" for informational headers or remarks.",
    "- For customerEmail: provide a valid email address or null (never a placeholder or invalid string).",
    "- Output ONLY a single valid JSON object matching the exact schema below (no markdown fences, no prose).",
    "",
    "Required JSON schema (AiRfqDraftOutput):",
    "{",
    '  "customerName": string | null,',
    '  "customerAddress": string | null,',
    '  "siteAddress": string | null,',
    '  "customerAttn": string | null,',
    '  "customerTel": string | null,',
    '  "customerEmail": string | null (valid email or null),',
    '  "salesRepName": string | null,',
    '  "requestedDeliveryNote": string | null,',
    '  "items": [ (at least 1 item)',
    "    {",
    '      "itemType": "PRODUCT" | "SERVICE" | "NOTE",',
    '      "description": string (non-empty),',
    '      "dimensionsText": string | null,',
    '      "quantity": integer > 0 | null (must be null for NOTE if not applicable),',
    '      "unit": string | null (e.g. "no.", "set", "Job.", or null),',
    '      "suggestedProductSku": string | null,',
    '      "confidence": number (between 0 and 1),',
    '      "notes": string | null',
    "    }",
    "  ],",
    '  "clarificationQuestions": string[] (questions for staff/customer, [] if none),',
    '  "summary": string (non-empty concise summary of the RFQ),',
    '  "confidence": number (between 0 and 1)',
    "}",
  ].join("\n");

  const sections: string[] = [
    "Parse the provided RFQ documents, images, and/or text into an AiRfqDraftOutput JSON object.",
  ];
  if (text?.trim()) {
    sections.push(`RFQ text:\n${text.trim()}`);
  }
  if (transcript?.trim()) {
    sections.push(`Audio transcript:\n${transcript.trim()}`);
  }
  if (!text?.trim() && !transcript?.trim()) {
    sections.push("No raw text was provided; extract the RFQ details from the attached files.");
  }

  return {
    system,
    prompt: sections.join("\n\n"),
  };
}
