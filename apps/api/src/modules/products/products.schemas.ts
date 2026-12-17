import { ProductStatusSchema } from "@repo/shared";
import { z } from "zod";

const emptyToUndefined = (val: unknown) =>
  typeof val === "string" && val.trim() === "" ? undefined : val;

const optionalNullableString = z.preprocess(
  (val) => (typeof val === "string" && val.trim() === "" ? null : val),
  z.string().trim().min(1).nullable().optional(),
);

const optionalNullablePositiveInt = z.preprocess(
  (val) => (val === "" || val === null || val === undefined ? null : val),
  z.coerce.number().int("Dimension must be an integer").positive("Dimension must be > 0").nullable().optional(),
);

export const ListPublicProductsQuerySchema = z.object({
  category: z.preprocess(emptyToUndefined, z.string().trim().min(1).optional()),
  q: z.preprocess(emptyToUndefined, z.string().trim().min(1).optional()),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export type ListPublicProductsQuery = z.infer<typeof ListPublicProductsQuerySchema>;

export const ListAdminProductsQuerySchema = ListPublicProductsQuerySchema.extend({
  status: z.preprocess(emptyToUndefined, ProductStatusSchema.optional()),
});

export type ListAdminProductsQuery = z.infer<typeof ListAdminProductsQuerySchema>;

export const CreateProductSchema = z.object({
  sku: z.string().trim().min(1, "SKU is required").max(100),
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
  category: z.string().trim().min(1, "Category is required").max(120),
  descriptionEn: optionalNullableString,
  descriptionZh: optionalNullableString,
  dimensionsText: optionalNullableString,
  heightMm: optionalNullablePositiveInt,
  lengthMm: optionalNullablePositiveInt,
  widthMm: optionalNullablePositiveInt,
  materials: z.array(z.string().trim().min(1)).default([]),
  colors: z.array(z.string().trim().min(1)).default([]),
  unit: z.string().trim().min(1).max(40).default("no."),
  unitPriceCents: z.number().int("unitPriceCents must be an integer").min(0),
  status: ProductStatusSchema.default("DRAFT"),
  isFeatured: z.boolean().default(false),
  sortOrder: z.coerce.number().int().min(0).max(99999).default(100),
});

export type CreateProductInput = z.infer<typeof CreateProductSchema>;

export const UpdateProductSchema = z.object({
  sku: z.string().trim().min(1).max(100).optional(),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(160)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase alphanumeric with hyphens")
    .optional(),
  titleEn: z.string().trim().min(1).max(300).optional(),
  titleZh: optionalNullableString,
  category: z.string().trim().min(1).max(120).optional(),
  descriptionEn: optionalNullableString,
  descriptionZh: optionalNullableString,
  dimensionsText: optionalNullableString,
  heightMm: optionalNullablePositiveInt,
  lengthMm: optionalNullablePositiveInt,
  widthMm: optionalNullablePositiveInt,
  coverImageKey: optionalNullableString,
  materials: z.array(z.string().trim().min(1)).optional(),
  colors: z.array(z.string().trim().min(1)).optional(),
  unit: z.string().trim().min(1).max(40).optional(),
  unitPriceCents: z.number().int("unitPriceCents must be an integer").min(0).optional(),
  status: ProductStatusSchema.optional(),
  isFeatured: z.boolean().optional(),
  sortOrder: z.coerce.number().int().min(0).max(99999).optional(),
});

export type UpdateProductInput = z.infer<typeof UpdateProductSchema>;

export const DeleteProductImageSchema = z.object({
  key: z.string().trim().min(1, "Image key is required"),
});

export type DeleteProductImageInput = z.infer<typeof DeleteProductImageSchema>;

export const SetProductCoverImageSchema = z.object({
  key: z.string().trim().min(1, "Cover image key is required"),
});

export type SetProductCoverImageInput = z.infer<typeof SetProductCoverImageSchema>;

export const CreateProductCategorySchema = z.object({
  name: z.string().trim().min(1, "Category name is required").max(80),
});

export type CreateProductCategoryInput = z.infer<typeof CreateProductCategorySchema>;
