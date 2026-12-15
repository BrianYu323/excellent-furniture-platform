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
const ALLOWED_IMAGE_MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export interface ProductResponseDto extends Product {
  imageUrls: string[];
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

  private async toProductDto(product: Product): Promise<ProductResponseDto> {
    const imageUrls = await Promise.all(
      product.imageKeys.map((key) => this.storage.getPublicOrSignedUrl(key)),
    );
    return {
      ...product,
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
        orderBy: { createdAt: "desc" },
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
        orderBy: { createdAt: "desc" },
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

    try {
      const product = await this.prisma.product.create({
        data: {
          sku: input.sku,
          slug,
          titleEn: input.titleEn,
          titleZh: input.titleZh ?? null,
          category: input.category,
          descriptionEn: input.descriptionEn,
          descriptionZh: input.descriptionZh ?? null,
          dimensionsText: input.dimensionsText ?? null,
          materials: input.materials,
          colors: input.colors,
          unit: input.unit,
          unitPriceCents: input.unitPriceCents,
          status: input.status,
        },
      });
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
          ...(input.dimensionsText !== undefined ? { dimensionsText: input.dimensionsText } : {}),
          ...(input.materials !== undefined ? { materials: input.materials } : {}),
          ...(input.colors !== undefined ? { colors: input.colors } : {}),
          ...(input.unit !== undefined ? { unit: input.unit } : {}),
          ...(input.unitPriceCents !== undefined ? { unitPriceCents: input.unitPriceCents } : {}),
          ...(input.status !== undefined ? { status: input.status } : {}),
        },
      });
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

    const updated = await this.prisma.product.update({
      where: { id },
      data: {
        imageKeys: [...existing.imageKeys, ...uploadedKeys],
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
    const updated = await this.prisma.product.update({
      where: { id },
      data: { imageKeys: nextKeys },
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
}
