import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import { type CaseStudy, Prisma, type Product } from "@prisma/client";
import { randomUUID } from "node:crypto";
import { PrismaService } from "../../prisma/prisma.service";
import { StorageService } from "../../storage/storage.service";
import type {
  CreateCaseInput,
  ListAdminCasesQuery,
  ListPublicCasesQuery,
  UpdateCaseInput,
} from "./cases.schemas";

const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;
const MAX_FEATURED_CASES = 6;
const ALLOWED_IMAGE_MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

type CaseWithProducts = CaseStudy & {
  products: Array<{
    sortOrder: number;
    product: Product;
  }>;
};

export interface CaseLinkedProductDto {
  id: string;
  slug: string;
  titleEn: string;
  titleZh: string | null;
  category: string;
  unitPriceCents: number;
  imageUrls: string[];
}

export interface CaseResponseDto extends CaseStudy {
  imageUrls: string[];
  tags: string[];
  products: CaseLinkedProductDto[];
}

export interface PaginatedCasesResponse {
  items: CaseResponseDto[];
  total: number;
  page: number;
  pageSize: number;
}

const CASE_INCLUDE = {
  products: {
    orderBy: { sortOrder: "asc" as const },
    include: {
      product: true,
    },
  },
} as const;

@Injectable()
export class CasesService {
  private readonly logger = new Logger(CasesService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  private slugify(text: string): string {
    const slug = text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 120);
    return slug || `case-${randomUUID().slice(0, 8)}`;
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

  private composeLocation(
    location?: string | null,
    region?: string | null,
    district?: string | null,
  ): string | null {
    if (location !== undefined && location !== null && location.trim()) {
      return location.trim();
    }
    const parts = [district?.trim(), region?.trim()].filter(Boolean);
    return parts.length > 0 ? parts.join(", ") : null;
  }

  private async toCaseDto(
    record: CaseWithProducts,
    publicOnly: boolean,
  ): Promise<CaseResponseDto> {
    const { products: linkedRows, ...caseFields } = record;

    const orderedCaseKeys = this.orderImageKeysWithCover(
      caseFields.imageKeys,
      caseFields.coverImageKey,
    );
    const imageUrls = await Promise.all(
      orderedCaseKeys.map((key) => this.storage.getPublicOrSignedUrl(key)),
    );

    const visibleLinks = publicOnly
      ? linkedRows.filter((row) => row.product.status === "ACTIVE")
      : linkedRows;

    const products: CaseLinkedProductDto[] = await Promise.all(
      visibleLinks.map(async ({ product }) => {
        const orderedProdKeys = this.orderImageKeysWithCover(
          product.imageKeys,
          product.coverImageKey,
        );
        return {
          id: product.id,
          slug: product.slug,
          titleEn: product.titleEn,
          titleZh: product.titleZh,
          category: product.category,
          unitPriceCents: product.unitPriceCents,
          imageUrls: await Promise.all(
            orderedProdKeys.map((key) => this.storage.getPublicOrSignedUrl(key)),
          ),
        };
      }),
    );

    const tags = Array.from(new Set(products.map((p) => p.category)));

    return {
      ...caseFields,
      imageKeys: orderedCaseKeys,
      coverImageKey: caseFields.coverImageKey ?? orderedCaseKeys[0] ?? null,
      imageUrls,
      tags,
      products,
    };
  }

  private buildSearchFilter(q?: string): Prisma.CaseStudyWhereInput | undefined {
    if (!q) {
      return undefined;
    }
    return {
      OR: [
        { titleEn: { contains: q, mode: "insensitive" } },
        { titleZh: { contains: q, mode: "insensitive" } },
        { clientName: { contains: q, mode: "insensitive" } },
        { location: { contains: q, mode: "insensitive" } },
        { summaryEn: { contains: q, mode: "insensitive" } },
        { summaryZh: { contains: q, mode: "insensitive" } },
      ],
    };
  }

  private async verifyAndDedupeProductIds(
    tx: Prisma.TransactionClient,
    productIds: string[],
  ): Promise<string[]> {
    const uniqueIds = Array.from(new Set(productIds));
    if (uniqueIds.length === 0) {
      return [];
    }

    const found = await tx.product.findMany({
      where: { id: { in: uniqueIds } },
      select: { id: true },
    });
    const foundSet = new Set(found.map((item) => item.id));
    const missing = uniqueIds.filter((id) => !foundSet.has(id));
    if (missing.length > 0) {
      throw new BadRequestException(
        `Referenced product IDs do not exist: ${missing.join(", ")}`,
      );
    }

    return uniqueIds;
  }

  async listPublic(query: ListPublicCasesQuery): Promise<PaginatedCasesResponse> {
    const where: Prisma.CaseStudyWhereInput = {
      isPublished: true,
      ...(this.buildSearchFilter(query.q) ?? {}),
    };

    const [rows, total] = await Promise.all([
      this.prisma.caseStudy.findMany({
        where,
        include: CASE_INCLUDE,
        orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
      }),
      this.prisma.caseStudy.count({ where }),
    ]);

    const items = await Promise.all(rows.map((row) => this.toCaseDto(row, true)));

    return {
      items,
      total,
      page: query.page,
      pageSize: query.pageSize,
    };
  }

  async getPublicBySlug(slug: string): Promise<CaseResponseDto> {
    const record = await this.prisma.caseStudy.findFirst({
      where: {
        slug,
        isPublished: true,
      },
      include: CASE_INCLUDE,
    });

    if (!record) {
      throw new NotFoundException(`Case study "${slug}" not found`);
    }

    return this.toCaseDto(record, true);
  }

  async listAdmin(query: ListAdminCasesQuery): Promise<PaginatedCasesResponse> {
    const where: Prisma.CaseStudyWhereInput = {
      ...(query.isPublished !== undefined ? { isPublished: query.isPublished } : {}),
      ...(this.buildSearchFilter(query.q) ?? {}),
    };

    const [rows, total] = await Promise.all([
      this.prisma.caseStudy.findMany({
        where,
        include: CASE_INCLUDE,
        orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
      }),
      this.prisma.caseStudy.count({ where }),
    ]);

    const items = await Promise.all(rows.map((row) => this.toCaseDto(row, false)));

    return {
      items,
      total,
      page: query.page,
      pageSize: query.pageSize,
    };
  }

  async create(input: CreateCaseInput): Promise<CaseResponseDto> {
    const slug = input.slug ?? this.slugify(input.titleEn);
    const location = this.composeLocation(
      input.location,
      input.locationRegion,
      input.locationDistrict,
    );

    try {
      const created = await this.prisma.$transaction(async (tx) => {
        if (input.isFeatured) {
          const featuredCount = await tx.caseStudy.count({
            where: { isFeatured: true },
          });
          if (featuredCount >= MAX_FEATURED_CASES) {
            throw new BadRequestException(
              `首頁精選項目案例最多只可選擇 ${MAX_FEATURED_CASES} 個，請先取消其中一個再設定。`,
            );
          }
        }

        const uniqueProductIds = await this.verifyAndDedupeProductIds(
          tx,
          input.productIds,
        );

        return tx.caseStudy.create({
          data: {
            slug,
            titleEn: input.titleEn,
            titleZh: input.titleZh ?? null,
            clientName: input.clientName ?? null,
            location,
            locationRegion: input.locationRegion ?? null,
            locationDistrict: input.locationDistrict ?? null,
            summaryEn: input.summaryEn ?? null,
            summaryZh: input.summaryZh ?? null,
            isPublished: input.isPublished,
            isFeatured: input.isFeatured,
            sortOrder: input.sortOrder,
            products:
              uniqueProductIds.length > 0
                ? {
                    create: uniqueProductIds.map((productId, index) => ({
                      productId,
                      sortOrder: index,
                    })),
                  }
                : undefined,
          },
          include: CASE_INCLUDE,
        });
      });

      return this.toCaseDto(created, false);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new ConflictException(`A case study with slug "${slug}" already exists`);
      }
      throw error;
    }
  }

  async update(id: string, input: UpdateCaseInput): Promise<CaseResponseDto> {
    try {
      const updated = await this.prisma.$transaction(async (tx) => {
        const existing = await tx.caseStudy.findUnique({ where: { id } });
        if (!existing) {
          throw new NotFoundException(`Case study "${id}" not found`);
        }

        if (input.isFeatured === true && !existing.isFeatured) {
          const featuredCount = await tx.caseStudy.count({
            where: {
              isFeatured: true,
              id: { not: id },
            },
          });
          if (featuredCount >= MAX_FEATURED_CASES) {
            throw new BadRequestException(
              `首頁精選項目案例最多只可選擇 ${MAX_FEATURED_CASES} 個，請先取消其中一個再設定。`,
            );
          }
        }

        if (input.productIds !== undefined) {
          const uniqueProductIds = await this.verifyAndDedupeProductIds(
            tx,
            input.productIds,
          );
          await tx.caseStudyProduct.deleteMany({
            where: { caseStudyId: id },
          });
          if (uniqueProductIds.length > 0) {
            await tx.caseStudyProduct.createMany({
              data: uniqueProductIds.map((productId, index) => ({
                caseStudyId: id,
                productId,
                sortOrder: index,
              })),
            });
          }
        }

        const nextRegion =
          input.locationRegion !== undefined
            ? input.locationRegion
            : existing.locationRegion;
        const nextDistrict =
          input.locationDistrict !== undefined
            ? input.locationDistrict
            : existing.locationDistrict;
        const regionChanged =
          input.locationRegion !== undefined ||
          input.locationDistrict !== undefined;
        const composedLocation =
          input.location !== undefined
            ? input.location
            : regionChanged
              ? this.composeLocation(null, nextRegion, nextDistrict)
              : undefined;

        return tx.caseStudy.update({
          where: { id },
          data: {
            ...(input.slug !== undefined ? { slug: input.slug } : {}),
            ...(input.titleEn !== undefined ? { titleEn: input.titleEn } : {}),
            ...(input.titleZh !== undefined ? { titleZh: input.titleZh } : {}),
            ...(input.clientName !== undefined ? { clientName: input.clientName } : {}),
            ...(composedLocation !== undefined ? { location: composedLocation } : {}),
            ...(input.locationRegion !== undefined ? { locationRegion: input.locationRegion } : {}),
            ...(input.locationDistrict !== undefined ? { locationDistrict: input.locationDistrict } : {}),
            ...(input.summaryEn !== undefined ? { summaryEn: input.summaryEn } : {}),
            ...(input.summaryZh !== undefined ? { summaryZh: input.summaryZh } : {}),
            ...(input.coverImageKey !== undefined ? { coverImageKey: input.coverImageKey } : {}),
            ...(input.isPublished !== undefined ? { isPublished: input.isPublished } : {}),
            ...(input.isFeatured !== undefined ? { isFeatured: input.isFeatured } : {}),
            ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
          },
          include: CASE_INCLUDE,
        });
      });

      return this.toCaseDto(updated, false);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new ConflictException("A case study with this slug already exists");
      }
      throw error;
    }
  }

  async remove(id: string): Promise<{ deleted: true; id: string }> {
    const existing = await this.prisma.caseStudy.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Case study "${id}" not found`);
    }

    await this.prisma.caseStudy.delete({ where: { id } });

    if (this.storage.isConfigured() && existing.imageKeys.length > 0) {
      await Promise.all(
        existing.imageKeys.map(async (key) => {
          try {
            await this.storage.deleteObject(key);
          } catch (error) {
            this.logger.warn(
              `Failed to delete case image "${key}" after deleting case "${id}": ${
                error instanceof Error ? error.message : String(error)
              }`,
            );
          }
        }),
      );
    }

    return { deleted: true, id };
  }

  async uploadImages(
    id: string,
    files: Express.Multer.File[],
  ): Promise<CaseResponseDto> {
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

    const existing = await this.prisma.caseStudy.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Case study "${id}" not found`);
    }

    if (!this.storage.isConfigured()) {
      throw new BadRequestException("Object storage is not configured for image uploads");
    }

    const uploadedKeys: string[] = [];
    for (const file of files) {
      const ext = ALLOWED_IMAGE_MIME_TO_EXT[file.mimetype];
      const key = `cases/${id}/${randomUUID()}.${ext}`;
      await this.storage.uploadBuffer(key, file.buffer, file.mimetype);
      uploadedKeys.push(key);
    }

    const nextImageKeys = [...existing.imageKeys, ...uploadedKeys];
    const nextCoverKey = existing.coverImageKey ?? nextImageKeys[0] ?? null;

    const updated = await this.prisma.caseStudy.update({
      where: { id },
      data: {
        imageKeys: nextImageKeys,
        coverImageKey: nextCoverKey,
      },
      include: CASE_INCLUDE,
    });

    return this.toCaseDto(updated, false);
  }

  async setCoverImage(id: string, key: string): Promise<CaseResponseDto> {
    const existing = await this.prisma.caseStudy.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Case study "${id}" not found`);
    }

    if (!existing.imageKeys.includes(key)) {
      throw new NotFoundException(`Image key "${key}" is not attached to case "${id}"`);
    }

    const orderedKeys = [key, ...existing.imageKeys.filter((item) => item !== key)];
    const updated = await this.prisma.caseStudy.update({
      where: { id },
      data: {
        coverImageKey: key,
        imageKeys: orderedKeys,
      },
      include: CASE_INCLUDE,
    });

    return this.toCaseDto(updated, false);
  }

  async deleteImage(id: string, key: string): Promise<CaseResponseDto> {
    const existing = await this.prisma.caseStudy.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Case study "${id}" not found`);
    }

    if (!existing.imageKeys.includes(key)) {
      throw new NotFoundException(`Image key "${key}" is not attached to case "${id}"`);
    }

    const nextKeys = existing.imageKeys.filter((item) => item !== key);
    const nextCoverKey =
      existing.coverImageKey === key ? (nextKeys[0] ?? null) : existing.coverImageKey;

    const updated = await this.prisma.caseStudy.update({
      where: { id },
      data: {
        imageKeys: nextKeys,
        coverImageKey: nextCoverKey,
      },
      include: CASE_INCLUDE,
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

    return this.toCaseDto(updated, false);
  }
}
