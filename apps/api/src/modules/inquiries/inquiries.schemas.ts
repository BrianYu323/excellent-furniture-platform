import { z } from "zod";

export const INQUIRY_STATUS_VALUES = [
  "NEW",
  "REVIEWED",
  "QUOTED",
  "ARCHIVED",
] as const;

export const InquiryStatusSchema = z.enum(INQUIRY_STATUS_VALUES);

const emptyToUndefined = (val: unknown) =>
  typeof val === "string" && val.trim() === "" ? undefined : val;

const optionalNullableTrimmedString = (max: number) =>
  z.preprocess(
    (val) => (typeof val === "string" && val.trim() === "" ? null : val),
    z.string().trim().min(1).max(max).nullable().optional(),
  );

export const CreateInquirySchema = z
  .object({
    companyName: optionalNullableTrimmedString(200),
    contactName: z.string().trim().min(1, "Contact name is required").max(200),
    contactEmail: z.preprocess(
      (val) => (typeof val === "string" && val.trim() === "" ? null : val),
      z.string().trim().email("Invalid email address").max(254).nullable().optional(),
    ),
    contactPhone: optionalNullableTrimmedString(50),
    siteAddress: optionalNullableTrimmedString(500),
    message: z
      .string()
      .trim()
      .min(1, "Message is required")
      .max(5000, "Message must be at most 5000 characters"),
    challengeToken: z.string().trim().min(1, "Human verification is required"),
    challengeAnswer: z
      .union([z.string(), z.number()])
      .transform((val) => String(val).trim())
      .refine((val) => val.length > 0, "Please answer the human verification question"),
    website: z.string().optional(),
  })
  .refine((data) => Boolean(data.contactEmail || data.contactPhone), {
    message: "At least one of contactEmail or contactPhone is required",
    path: ["contactEmail"],
  });

export type CreateInquiryInput = z.infer<typeof CreateInquirySchema>;

export const ListAdminInquiriesQuerySchema = z.object({
  status: z.preprocess(emptyToUndefined, InquiryStatusSchema.optional()),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export type ListAdminInquiriesQuery = z.infer<typeof ListAdminInquiriesQuerySchema>;

export const UpdateInquirySchema = z.object({
  status: InquiryStatusSchema.optional(),
  linkedDocId: z.preprocess(
    (val) => (typeof val === "string" && val.trim() === "" ? null : val),
    z.string().trim().min(1).nullable().optional(),
  ),
});

export type UpdateInquiryInput = z.infer<typeof UpdateInquirySchema>;
