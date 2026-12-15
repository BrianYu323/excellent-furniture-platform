import {
  DocStatusSchema,
  DocTypeSchema,
  DocumentItemInputSchema,
} from "@repo/shared";
import { z } from "zod";

const emptyToUndefined = (val: unknown) =>
  typeof val === "string" && val.trim() === "" ? undefined : val;

export const ListDocumentsQuerySchema = z.object({
  docType: z.preprocess(emptyToUndefined, DocTypeSchema.optional()),
  status: z.preprocess(emptyToUndefined, DocStatusSchema.optional()),
  q: z.preprocess(emptyToUndefined, z.string().trim().min(1).optional()),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export type ListDocumentsQuery = z.infer<typeof ListDocumentsQuerySchema>;

export const UpdateDocumentSchema = z.object({
  issueDate: z.coerce.date().optional(),
  salesRepName: z.string().trim().min(1).optional(),
  customerName: z.string().trim().min(1).optional(),
  customerAddress: z.string().trim().min(1).optional(),
  siteAddress: z.string().trim().min(1).nullable().optional(),
  customerAttn: z.string().trim().min(1).nullable().optional(),
  customerTel: z.string().trim().min(1).nullable().optional(),
  customerEmail: z.string().trim().email().nullable().optional(),
  discountCents: z.number().int().min(0).optional(),
  validityTerms: z.string().trim().min(1).optional(),
  deliveryTerms: z.string().trim().min(1).optional(),
  paymentTerms: z.string().trim().min(1).optional(),
  notes: z.string().trim().nullable().optional(),
  items: z
    .array(DocumentItemInputSchema)
    .min(1, "At least one line item is required")
    .optional(),
});

export type UpdateDocumentInput = z.input<typeof UpdateDocumentSchema>;
export type UpdateDocumentData = z.output<typeof UpdateDocumentSchema>;

export const UpdateDocumentStatusSchema = z.object({
  status: DocStatusSchema,
});

export type UpdateDocumentStatusInput = z.infer<typeof UpdateDocumentStatusSchema>;
