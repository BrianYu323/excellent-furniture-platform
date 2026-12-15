import { z } from "zod";

const emptyToUndefined = (val: unknown) =>
  typeof val === "string" && val.trim() === "" ? undefined : val;

const optionalNullableString = z.preprocess(
  (val) => (typeof val === "string" && val.trim() === "" ? null : val),
  z.string().trim().min(1).nullable().optional(),
);

const optionalNullableDate = z.preprocess(
  (val) => (val === "" ? null : val),
  z.coerce.date().nullable().optional(),
);

export const ListPublicCasesQuerySchema = z.object({
  q: z.preprocess(emptyToUndefined, z.string().trim().min(1).optional()),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export type ListPublicCasesQuery = z.infer<typeof ListPublicCasesQuerySchema>;

export const ListAdminCasesQuerySchema = ListPublicCasesQuerySchema.extend({
  isPublished: z.preprocess(
    (val) => {
      if (val === "true" || val === true) return true;
      if (val === "false" || val === false) return false;
      return undefined;
    },
    z.boolean().optional(),
  ),
});

export type ListAdminCasesQuery = z.infer<typeof ListAdminCasesQuerySchema>;

export const CreateCaseSchema = z.object({
  slug: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .trim()
      .min(1)
      .max(160)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase alphanumeric with hyphens")
      .optional(),
  ),
  titleEn: z.string().trim().min(1, "English title is required").max(300),
  titleZh: optionalNullableString,
  clientName: optionalNullableString,
  location: optionalNullableString,
  summaryEn: z.string().trim().min(1, "English summary is required").max(10000),
  summaryZh: optionalNullableString,
  completedAt: optionalNullableDate,
  isPublished: z.boolean().default(false),
  productIds: z.array(z.string().trim().min(1)).default([]),
});

export type CreateCaseInput = z.infer<typeof CreateCaseSchema>;

export const UpdateCaseSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1)
    .max(160)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase alphanumeric with hyphens")
    .optional(),
  titleEn: z.string().trim().min(1).max(300).optional(),
  titleZh: optionalNullableString,
  clientName: optionalNullableString,
  location: optionalNullableString,
  summaryEn: z.string().trim().min(1).max(10000).optional(),
  summaryZh: optionalNullableString,
  completedAt: optionalNullableDate,
  isPublished: z.boolean().optional(),
  productIds: z.array(z.string().trim().min(1)).optional(),
});

export type UpdateCaseInput = z.infer<typeof UpdateCaseSchema>;
