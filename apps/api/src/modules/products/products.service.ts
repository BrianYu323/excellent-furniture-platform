import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import { Prisma, type Product } from "@prisma/client";
import { randomUUID } from "node:crypto";
import { PrismaService } from "../../prisma/prisma.service";
import { StorageService } from "../../storage/storage.service";
import type {
  CreateProductInput,
  ListAdminProductsQuery,
  ListPublicProductsQuery,
  UpdateProductInput,
} from "./products.schemas";

const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;
const MAX_FEATURED_PRODUCTS = 10;
const ALLOWED_IMAGE_MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export interface ProductResponseDto extends Product {
  imageUrls: string[];
}

export interface ProductCategoryDto {
  id: string;
  name: string;
  sortOrder: number;
  productCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface PaginatedProductsResponse {
  items: ProductResponseDto[];
  total: number;
  page: number;
  pageSize: number;
}

@Injectable()
export class ProductsService {
  private readonly logger = new Logger(ProductsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  private slugify(text: string, fallback: string): string {
    const slug = text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 120);
    if (slug) {
      return slug;
    }
    const fallbackSlug = fallback
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    return fallbackSlug || `product-${randomUUID().slice(0, 8)}`;
  }

  private orderImageKeysWithCover(
    imageKeys: string[],
    coverImageKey: string | null,
  ): string[] {
    if (!coverImageKey || !imageKeys.includes(coverImageKey)) {
      return imageKeys;
    }
    return [coverImageKey, ...imageKeys.filter((k) => k !== coverImageKey)];
  }

  private formatDimensionsFromMm(
    lengthMm?: number | null,
    widthMm?: number | null,
    heightMm?: number | null,
  ): string | null {
    const parts: string[] = [];
    if (lengthMm) parts.push(`${lengthMm} L`);
    if (widthMm) parts.push(`${widthMm} W`);
    if (heightMm) parts.push(`${heightMm} H`);
    if (parts.length === 0) return null;
    return `Size : ${parts.join(" x ")} mm`;
  }

  private async toProductDto(product: Product): Promise<ProductResponseDto> {
    const orderedKeys = this.orderImageKeysWithCover(
      product.imageKeys,
      product.coverImageKey,
    );
    const imageUrls = await Promise.all(
      orderedKeys.map((key) => this.storage.getPublicOrSignedUrl(key)),
    );
    return {
      ...product,
      imageKeys: orderedKeys,
      coverImageKey: product.coverImageKey ?? orderedKeys[0] ?? null,
      imageUrls,
    };
  }

  private buildSearchFilter(q?: string): Prisma.ProductWhereInput | undefined {
    if (!q) {
      return undefined;
    }
    return {
      OR: [
        { titleEn: { contains: q, mode: "insensitive" } },
        { titleZh: { contains: q, mode: "insensitive" } },
        { sku: { contains: q, mode: "insensitive" } },
        { category: { contains: q, mode: "insensitive" } },
        { descriptionEn: { contains: q, mode: "insensitive" } },
        { descriptionZh: { contains: q, mode: "insensitive" } },
      ],
    };
  }

  async listPublic(query: ListPublicProductsQuery): Promise<PaginatedProductsResponse> {
    const where: Prisma.ProductWhereInput = {
      status: "ACTIVE",
      ...(query.category ? { category: query.category } : {}),
      ...(this.buildSearchFilter(query.q) ?? {}),
    };

    const [rows, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
      }),
      this.prisma.product.count({ where }),
    ]);

    const items = await Promise.all(rows.map((row) => this.toProductDto(row)));

    return {
      items,
      total,
      page: query.page,
      pageSize: query.pageSize,
    };
  }

  async listPublicCategories(): Promise<string[]> {
    const rows = await this.prisma.product.findMany({
      where: { status: "ACTIVE" },
      distinct: ["category"],
      select: { category: true },
      orderBy: { category: "asc" },
    });
    return rows.map((row) => row.category);
  }

  async getPublicByIdOrSlug(idOrSlug: string): Promise<ProductResponseDto> {
    const product = await this.prisma.product.findFirst({
      where: {
        status: "ACTIVE",
        OR: [{ id: idOrSlug }, { slug: idOrSlug }],
      },
    });

    if (!product) {
      throw new NotFoundException(`Product "${idOrSlug}" not found`);
    }

    return this.toProductDto(product);
  }

  async listAdmin(query: ListAdminProductsQuery): Promise<PaginatedProductsResponse> {
    const where: Prisma.ProductWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.category ? { category: query.category } : {}),
      ...(this.buildSearchFilter(query.q) ?? {}),
    };

    const [rows, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
      }),
      this.prisma.product.count({ where }),
    ]);

    const items = await Promise.all(rows.map((row) => this.toProductDto(row)));

    return {
      items,
      total,
      page: query.page,
      pageSize: query.pageSize,
    };
  }

  async create(input: CreateProductInput): Promise<ProductResponseDto> {
    const slug = input.slug ?? this.slugify(input.titleEn, input.sku);
    const heightMm = input.heightMm ?? null;
    const lengthMm = input.lengthMm ?? null;
    const widthMm = input.widthMm ?? null;
    const dimensionsText =
      input.dimensionsText ??
      this.formatDimensionsFromMm(lengthMm, widthMm, heightMm);

    if (input.isFeatured) {
      const featuredCount = await this.prisma.product.count({
        where: { isFeatured: true },
      });
      if (featuredCount >= MAX_FEATURED_PRODUCTS) {
        throw new BadRequestException(
          `首頁精選產品最多只可選擇 ${MAX_FEATURED_PRODUCTS} 個，請先取消其中一個再設定。`,
        );
      }
    }

    try {
      const product = await this.prisma.product.create({
        data: {
          sku: input.sku,
          slug,
          titleEn: input.titleEn,
          titleZh: input.titleZh ?? null,
          category: input.category,
          descriptionEn: input.descriptionEn ?? null,
          descriptionZh: input.descriptionZh ?? null,
          dimensionsText,
          heightMm,
          lengthMm,
          widthMm,
          materials: input.materials,
          colors: input.colors,
          unit: input.unit,
          unitPriceCents: input.unitPriceCents,
          status: input.status,
          isFeatured: input.isFeatured,
          sortOrder: input.sortOrder,
        },
      });
      await this.ensureCategoryExists(product.category);
      return this.toProductDto(product);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new ConflictException("A product with this SKU or slug already exists");
      }
      throw error;
    }
  }

  async update(id: string, input: UpdateProductInput): Promise<ProductResponseDto> {
    const existing = await this.prisma.product.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Product "${id}" not found`);
    }

    if (input.isFeatured === true && !existing.isFeatured) {
      const featuredCount = await this.prisma.product.count({
        where: {
          isFeatured: true,
          id: { not: id },
        },
      });
      if (featuredCount >= MAX_FEATURED_PRODUCTS) {
        throw new BadRequestException(
          `首頁精選產品最多只可選擇 ${MAX_FEATURED_PRODUCTS} 個，請先取消其中一個再設定。`,
        );
      }
    }

    const nextHeightMm =
      input.heightMm !== undefined ? input.heightMm : existing.heightMm;
    const nextLengthMm =
      input.lengthMm !== undefined ? input.lengthMm : existing.lengthMm;
    const nextWidthMm =
      input.widthMm !== undefined ? input.widthMm : existing.widthMm;
    const dimsChanged =
      input.heightMm !== undefined ||
      input.lengthMm !== undefined ||
      input.widthMm !== undefined;
    const computedDimensionsText =
      input.dimensionsText !== undefined
        ? input.dimensionsText
        : dimsChanged
          ? this.formatDimensionsFromMm(nextLengthMm, nextWidthMm, nextHeightMm)
          : undefined;

    try {
      const updated = await this.prisma.product.update({
        where: { id },
        data: {
          ...(input.sku !== undefined ? { sku: input.sku } : {}),
          ...(input.slug !== undefined ? { slug: input.slug } : {}),
          ...(input.titleEn !== undefined ? { titleEn: input.titleEn } : {}),
          ...(input.titleZh !== undefined ? { titleZh: input.titleZh } : {}),
          ...(input.category !== undefined ? { category: input.category } : {}),
          ...(input.descriptionEn !== undefined ? { descriptionEn: input.descriptionEn } : {}),
          ...(input.descriptionZh !== undefined ? { descriptionZh: input.descriptionZh } : {}),
          ...(computedDimensionsText !== undefined ? { dimensionsText: computedDimensionsText } : {}),
          ...(input.heightMm !== undefined ? { heightMm: input.heightMm } : {}),
          ...(input.lengthMm !== undefined ? { lengthMm: input.lengthMm } : {}),
          ...(input.widthMm !== undefined ? { widthMm: input.widthMm } : {}),
          ...(input.coverImageKey !== undefined ? { coverImageKey: input.coverImageKey } : {}),
          ...(input.materials !== undefined ? { materials: input.materials } : {}),
          ...(input.colors !== undefined ? { colors: input.colors } : {}),
          ...(input.unit !== undefined ? { unit: input.unit } : {}),
          ...(input.unitPriceCents !== undefined ? { unitPriceCents: input.unitPriceCents } : {}),
          ...(input.status !== undefined ? { status: input.status } : {}),
          ...(input.isFeatured !== undefined ? { isFeatured: input.isFeatured } : {}),
          ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
        },
      });
      await this.ensureCategoryExists(updated.category);
      return this.toProductDto(updated);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new ConflictException("A product with this SKU or slug already exists");
      }
      throw error;
    }
  }

  async softDelete(id: string): Promise<ProductResponseDto> {
    const existing = await this.prisma.product.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Product "${id}" not found`);
    }

    const updated = await this.prisma.product.update({
      where: { id },
      data: { status: "ARCHIVED" },
    });
    return this.toProductDto(updated);
  }

  async uploadImages(
    id: string,
    files: Express.Multer.File[],
  ): Promise<ProductResponseDto> {
    if (!files || files.length === 0) {
      throw new BadRequestException("At least one image file is required");
    }
    if (files.length > 10) {
      throw new BadRequestException("Maximum 10 image files per upload");
    }

    for (const file of files) {
      const ext = ALLOWED_IMAGE_MIME_TO_EXT[file.mimetype];
      if (!ext) {
        throw new BadRequestException(
          `Unsupported image mimetype "${file.mimetype}". Allowed: image/jpeg, image/png, image/webp`,
        );
      }
      if (file.size > MAX_IMAGE_SIZE_BYTES) {
        throw new BadRequestException(
          `File "${file.originalname}" exceeds the 10 MB size limit`,
        );
      }
    }

    const existing = await this.prisma.product.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Product "${id}" not found`);
    }

    if (!this.storage.isConfigured()) {
      throw new BadRequestException("Object storage is not configured for image uploads");
    }

    const uploadedKeys: string[] = [];
    for (const file of files) {
      const ext = ALLOWED_IMAGE_MIME_TO_EXT[file.mimetype];
      const key = `products/${id}/${randomUUID()}.${ext}`;
      await this.storage.uploadBuffer(key, file.buffer, file.mimetype);
      uploadedKeys.push(key);
    }

    const nextImageKeys = [...existing.imageKeys, ...uploadedKeys];
    const nextCoverKey = existing.coverImageKey ?? nextImageKeys[0] ?? null;

    const updated = await this.prisma.product.update({
      where: { id },
      data: {
        imageKeys: nextImageKeys,
        coverImageKey: nextCoverKey,
      },
    });

    return this.toProductDto(updated);
  }

  async setCoverImage(id: string, key: string): Promise<ProductResponseDto> {
    const existing = await this.prisma.product.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Product "${id}" not found`);
    }

    if (!existing.imageKeys.includes(key)) {
      throw new NotFoundException(`Image key "${key}" is not attached to product "${id}"`);
    }

    const orderedKeys = [key, ...existing.imageKeys.filter((item) => item !== key)];
    const updated = await this.prisma.product.update({
      where: { id },
      data: {
        coverImageKey: key,
        imageKeys: orderedKeys,
      },
    });

    return this.toProductDto(updated);
  }

  async deleteImage(id: string, key: string): Promise<ProductResponseDto> {
    const existing = await this.prisma.product.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Product "${id}" not found`);
    }

    if (!existing.imageKeys.includes(key)) {
      throw new NotFoundException(`Image key "${key}" is not attached to product "${id}"`);
    }

    const nextKeys = existing.imageKeys.filter((item) => item !== key);
    const nextCoverKey =
      existing.coverImageKey === key ? (nextKeys[0] ?? null) : existing.coverImageKey;

    const updated = await this.prisma.product.update({
      where: { id },
      data: {
        imageKeys: nextKeys,
        coverImageKey: nextCoverKey,
      },
    });

    if (this.storage.isConfigured()) {
      try {
        await this.storage.deleteObject(key);
      } catch (error) {
        this.logger.warn(
          `Failed to delete S3 object "${key}" after DB unlink: ${
            error instanceof Error ? error.message : String(error)
          }`,
        );
      }
    }

    return this.toProductDto(updated);
  }

  private async ensureCategoryExists(name: string): Promise<void> {
    const trimmed = name.trim();
    if (!trimmed) return;
    await this.prisma.productCategory.createMany({
      data: [{ name: trimmed }],
      skipDuplicates: true,
    });
  }

  private async syncCategoriesFromProducts(): Promise<void> {
    const distinctRows = await this.prisma.product.findMany({
      distinct: ["category"],
      select: { category: true },
    });
    const names = Array.from(
      new Set(distinctRows.map((row) => row.category.trim()).filter(Boolean)),
    );
    if (names.length === 0) return;

    await this.prisma.productCategory.createMany({
      data: names.map((name) => ({ name })),
      skipDuplicates: true,
    });
  }

  async listAdminCategories(): Promise<ProductCategoryDto[]> {
    await this.syncCategoriesFromProducts();

    const [categories, groupedCounts] = await Promise.all([
      this.prisma.productCategory.findMany({
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      }),
      this.prisma.product.groupBy({
        by: ["category"],
        _count: { _all: true },
      }),
    ]);

    const countMap = new Map<string, number>(
      groupedCounts.map((row) => [row.category, row._count._all]),
    );

    return categories.map((cat) => ({
      ...cat,
      productCount: countMap.get(cat.name) ?? 0,
    }));
  }

  async createCategory(name: string): Promise<ProductCategoryDto> {
    const trimmed = name.trim();
    const existing = await this.prisma.productCategory.findFirst({
      where: {
        name: { equals: trimmed, mode: "insensitive" },
      },
    });

    if (existing) {
      throw new ConflictException(`產品分類「${existing.name}」已存在`);
    }

    const created = await this.prisma.productCategory.create({
      data: { name: trimmed },
    });

    return {
      ...created,
      productCount: 0,
    };
  }

  async deleteCategory(id: string): Promise<{ deleted: true; id: string }> {
    const found = await this.prisma.productCategory.findUnique({ where: { id } });
    if (!found) {
      throw new NotFoundException(`Product category "${id}" not found`);
    }

    const productCount = await this.prisma.product.count({
      where: { category: found.name },
    });

    if (productCount > 0) {
      throw new ConflictException(
        `無法刪除：目前仍有 ${productCount} 個產品使用「${found.name}」分類，請先更改該批產品的分類。`,
      );
    }

    await this.prisma.productCategory.delete({ where: { id } });
    return { deleted: true, id };
  }
}
