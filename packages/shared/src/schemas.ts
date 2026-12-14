import { z } from "zod";
import {
  DOC_STATUS_VALUES,
  DOC_TYPE_VALUES,
  LINE_ITEM_TYPE_VALUES,
  PRODUCT_STATUS_VALUES,
} from "./constants";

export const DocTypeSchema = z.enum(DOC_TYPE_VALUES);
export const DocStatusSchema = z.enum(DOC_STATUS_VALUES);
export const LineItemTypeSchema = z.enum(LINE_ITEM_TYPE_VALUES);
export const ProductStatusSchema = z.enum(PRODUCT_STATUS_VALUES);

export const CompanySnapshotSchema = z.object({
  code: z.string().min(1),
  nameEn: z.string().min(1),
  nameLegalEn: z.string().min(1),
  nameZh: z.string().min(1),
  chopTextEn: z.string().min(1),
  phone: z.string().min(1),
  addressEn: z.string().min(1),
  currency: z.literal("HKD"),
  currencyNote: z.string().min(1),
  defaultValidityTerms: z.string().min(1),
  defaultDeliveryTerms: z.string().min(1),
  defaultPaymentTerms: z.string().min(1),
  authorizedSignLabel: z.string().min(1),
  customerAcceptLabel: z.string().min(1),
  customerSignLabel: z.string().min(1),
});

export type CompanySnapshot = z.infer<typeof CompanySnapshotSchema>;

const NoteDocumentItemInputSchema = z
  .object({
    itemType: z.literal("NOTE"),
    sortOrder: z.number().int().min(0),
    productId: z.string().min(1).nullable().optional(),
    description: z.string().trim().min(1, "NOTE description cannot be empty"),
    dimensionsText: z.string().trim().min(1).nullable().optional(),
    quantity: z.null().optional(),
    unit: z.null().optional(),
    unitPriceCents: z.null().optional(),
  })
  .strict();

const ProductDocumentItemInputSchema = z
  .object({
    itemType: z.literal("PRODUCT"),
    sortOrder: z.number().int().min(0),
    productId: z.string().min(1).nullable().optional(),
    description: z.string().trim().min(1, "PRODUCT description cannot be empty"),
    dimensionsText: z.string().trim().min(1).nullable().optional(),
    quantity: z.number().int().positive("PRODUCT quantity must be a positive integer"),
    unit: z.string().trim().min(1).default("no."),
    unitPriceCents: z
      .number()
      .int("unitPriceCents must be an integer")
      .min(0, "unitPriceCents cannot be negative"),
  })
  .strict();

const ServiceDocumentItemInputSchema = z
  .object({
    itemType: z.literal("SERVICE"),
    sortOrder: z.number().int().min(0),
    productId: z.string().min(1).nullable().optional(),
    description: z.string().trim().min(1, "SERVICE description cannot be empty"),
    dimensionsText: z.string().trim().min(1).nullable().optional(),
    quantity: z.number().int().positive("SERVICE quantity must be a positive integer"),
    unit: z.string().trim().min(1).default("Job."),
    unitPriceCents: z
      .number()
      .int("unitPriceCents must be an integer")
      .min(0, "unitPriceCents cannot be negative"),
  })
  .strict();

export const DocumentItemInputSchema = z
  .discriminatedUnion("itemType", [
    NoteDocumentItemInputSchema,
    ProductDocumentItemInputSchema,
    ServiceDocumentItemInputSchema,
  ])
  .transform((item) => {
    if (item.itemType === "NOTE") {
      return {
        itemType: item.itemType,
        sortOrder: item.sortOrder,
        productId: item.productId ?? null,
        description: item.description,
        dimensionsText: item.dimensionsText ?? null,
        quantity: null,
        unit: null,
        unitPriceCents: null,
      };
    }

    return {
      itemType: item.itemType,
      sortOrder: item.sortOrder,
      productId: item.productId ?? null,
      description: item.description,
      dimensionsText: item.dimensionsText ?? null,
      quantity: item.quantity,
      unit: item.unit,
      unitPriceCents: item.unitPriceCents,
    };
  });

export type DocumentItemInput = z.input<typeof DocumentItemInputSchema>;
export type NormalizedDocumentItemInput = z.output<typeof DocumentItemInputSchema>;

export const CreateDocumentSchema = z.object({
  docType: DocTypeSchema,
  parentDocId: z.string().min(1).nullable().optional(),
  issueDate: z.coerce.date().optional(),
  salesRepName: z.string().trim().min(1),
  customerName: z.string().trim().min(1),
  customerAddress: z.string().trim().min(1),
  siteAddress: z.string().trim().min(1).nullable().optional(),
  customerAttn: z.string().trim().min(1).nullable().optional(),
  customerTel: z.string().trim().min(1).nullable().optional(),
  customerEmail: z.string().trim().email().nullable().optional(),
  discountCents: z.number().int().min(0).default(0),
  validityTerms: z.string().trim().min(1).optional(),
  deliveryTerms: z.string().trim().min(1).optional(),
  paymentTerms: z.string().trim().min(1).optional(),
  notes: z.string().trim().nullable().optional(),
  items: z.array(DocumentItemInputSchema).min(1, "At least one line item is required"),
});

export type CreateDocumentInput = z.input<typeof CreateDocumentSchema>;
export type CreateDocumentData = z.output<typeof CreateDocumentSchema>;

export const AiRfqDraftItemSchema = z.object({
  itemType: LineItemTypeSchema,
  description: z.string().trim().min(1),
  dimensionsText: z.string().trim().min(1).nullable().default(null),
  quantity: z.number().int().positive().nullable().default(null),
  unit: z.string().trim().min(1).nullable().default(null),
  suggestedProductSku: z.string().trim().min(1).nullable().default(null),
  confidence: z.number().min(0).max(1),
  notes: z.string().trim().nullable().default(null),
});

/**
 * Structured output contract for AI RFQ parsing.
 * Intentionally excludes any monetary arithmetic, prices, or document numbers.
 */
export const AiRfqDraftOutputSchema = z.object({
  customerName: z.string().trim().min(1).nullable().default(null),
  customerAddress: z.string().trim().min(1).nullable().default(null),
  siteAddress: z.string().trim().min(1).nullable().default(null),
  customerAttn: z.string().trim().min(1).nullable().default(null),
  customerTel: z.string().trim().min(1).nullable().default(null),
  customerEmail: z.string().trim().email().nullable().default(null),
  salesRepName: z.string().trim().min(1).nullable().default(null),
  requestedDeliveryNote: z.string().trim().nullable().default(null),
  items: z.array(AiRfqDraftItemSchema).min(1),
  clarificationQuestions: z.array(z.string().trim().min(1)).default([]),
  summary: z.string().trim().min(1),
  confidence: z.number().min(0).max(1),
});

export type AiRfqDraftOutput = z.infer<typeof AiRfqDraftOutputSchema>;

/**
 * Structured output contract for AI photo/voice product drafting.
 * Unit prices are entered manually by staff (never generated by AI).
 */
export const AiProductDraftOutputSchema = z.object({
  titleEn: z.string().trim().min(1),
  titleZh: z.string().trim().min(1).nullable().default(null),
  category: z.string().trim().min(1),
  descriptionEn: z.string().trim().min(1),
  descriptionZh: z.string().trim().min(1).nullable().default(null),
  dimensionsText: z.string().trim().min(1).nullable().default(null),
  materials: z.array(z.string().trim().min(1)).default([]),
  colors: z.array(z.string().trim().min(1)).default([]),
  suggestedUnit: z.string().trim().min(1).default("no."),
  suggestedSkuPrefix: z.string().trim().min(1).nullable().default(null),
  tags: z.array(z.string().trim().min(1)).default([]),
  confidence: z.number().min(0).max(1),
  missingDetails: z.array(z.string().trim().min(1)).default([]),
});

export type AiProductDraftOutput = z.infer<typeof AiProductDraftOutputSchema>;
