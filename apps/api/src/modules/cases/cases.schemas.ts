import { z } from "zod";

const emptyToUndefined = (val: unknown) =>
  typeof val === "string" && val.trim() === "" ? undefined : val;

const optionalNullableString = z.preprocess(
  (val) => (typeof val === "string" && val.trim() === "" ? null : val),
  z.string().trim().min(1).nullable().optional(),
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
  locationRegion: optionalNullableString,
  locationDistrict: optionalNullableString,
  summaryEn: optionalNullableString,
  summaryZh: optionalNullableString,
  isPublished: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  sortOrder: z.coerce.number().int().min(0).max(99999).default(100),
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
  locationRegion: optionalNullableString,
  locationDistrict: optionalNullableString,
  summaryEn: optionalNullableString,
  summaryZh: optionalNullableString,
  coverImageKey: optionalNullableString,
  isPublished: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  sortOrder: z.coerce.number().int().min(0).max(99999).optional(),
  productIds: z.array(z.string().trim().min(1)).optional(),
});

export type UpdateCaseInput = z.infer<typeof UpdateCaseSchema>;

export const DeleteCaseImageSchema = z.object({
  key: z.string().trim().min(1, "Image key is required"),
});

export type DeleteCaseImageInput = z.infer<typeof DeleteCaseImageSchema>;

export const SetCaseCoverImageSchema = z.object({
  key: z.string().trim().min(1, "Cover image key is required"),
});

export type SetCaseCoverImageInput = z.infer<typeof SetCaseCoverImageSchema>;
