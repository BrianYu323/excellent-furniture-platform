import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from "@nestjs/common";
import type { DocStatus, DocType, DocumentItem, Prisma } from "@prisma/client";
import {
  type CompanySnapshot,
  CompanySnapshotSchema,
  type CreateDocumentData,
  DEFAULT_COMPANY_PROFILE,
  type DocumentItemInput,
  calculateDocumentTotals,
} from "@repo/shared";
import { PrismaService } from "../../prisma/prisma.service";
import { DocumentNumberService } from "./document-number.service";
import { assertValidStatusTransition } from "./document-status";
import type {
  ListDocumentsQuery,
  UpdateDocumentData,
} from "./documents.schemas";

const DOC_BRIEF_SELECT = {
  id: true,
  docNumber: true,
  docType: true,
  status: true,
  issueDate: true,
  totalCents: true,
  createdAt: true,
} as const;

const DOCUMENT_DETAIL_INCLUDE = {
  items: {
    orderBy: { sortOrder: "asc" as const },
  },
  parentDoc: {
    select: DOC_BRIEF_SELECT,
  },
  childDocs: {
    select: DOC_BRIEF_SELECT,
    orderBy: { createdAt: "asc" as const },
  },
  createdBy: {
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  },
} as const;

@Injectable()
export class DocumentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly documentNumberService: DocumentNumberService,
  ) {}

  private computeTotalsOrThrow(
    items: readonly DocumentItemInput[],
    discountCents: number,
  ) {
    try {
      return calculateDocumentTotals(items, discountCents);
    } catch (error) {
      if (error instanceof RangeError) {
        throw new BadRequestException(error.message);
      }
      throw error;
    }
  }

  private async verifyProductIdsExist(
    tx: Prisma.TransactionClient,
    items: readonly { productId?: string | null }[],
  ): Promise<void> {
    const productIds = Array.from(
      new Set(
        items
          .map((item) => item.productId)
          .filter((id): id is string => typeof id === "string" && id.length > 0),
      ),
    );
    if (productIds.length === 0) {
      return;
    }

    const found = await tx.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true },
    });
    const foundSet = new Set(found.map((row) => row.id));
    const missing = productIds.filter((id) => !foundSet.has(id));
    if (missing.length > 0) {
      throw new BadRequestException(
        `Referenced productId(s) do not exist: ${missing.join(", ")}`,
      );
    }
  }

  private async getValidatedCompanySnapshot(
    tx: Prisma.TransactionClient,
  ): Promise<CompanySnapshot> {
    const profile = await tx.companyProfile.findUnique({
      where: { code: "DEFAULT" },
    });

    const rawSnapshot = profile
      ? {
          code: profile.code,
          nameEn: profile.nameEn,
          nameLegalEn: profile.nameLegalEn,
          nameZh: profile.nameZh,
          chopTextEn: profile.chopTextEn,
          phone: profile.phone,
          addressEn: profile.addressEn,
          currency: profile.currency,
          currencyNote: profile.currencyNote,
          defaultValidityTerms: profile.defaultValidityTerms,
          defaultDeliveryTerms: profile.defaultDeliveryTerms,
          defaultPaymentTerms: profile.defaultPaymentTerms,
          authorizedSignLabel: profile.authorizedSignLabel,
          customerAcceptLabel: profile.customerAcceptLabel,
          customerSignLabel: profile.customerSignLabel,
        }
      : { ...DEFAULT_COMPANY_PROFILE };

    return CompanySnapshotSchema.parse(rawSnapshot);
  }

  private toDocumentItemInput(item: DocumentItem): DocumentItemInput {
    if (item.itemType === "NOTE") {
      return {
        itemType: "NOTE",
        sortOrder: item.sortOrder,
        productId: item.productId,
        description: item.description,
        dimensionsText: item.dimensionsText,
        quantity: null,
        unit: null,
        unitPriceCents: null,
      };
    }

    return {
      itemType: item.itemType,
      sortOrder: item.sortOrder,
      productId: item.productId,
      description: item.description,
      dimensionsText: item.dimensionsText,
      quantity: item.quantity ?? 0,
      unit: item.unit ?? (item.itemType === "SERVICE" ? "Job." : "no."),
      unitPriceCents: item.unitPriceCents ?? 0,
    };
  }

  async create(data: CreateDocumentData, userId: string) {
    const totals = this.computeTotalsOrThrow(data.items, data.discountCents);
    const issueDate = data.issueDate ?? new Date();

    return this.prisma.$transaction(async (tx) => {
      await this.verifyProductIdsExist(tx, totals.items);

      if (data.parentDocId) {
        const parent = await tx.document.findUnique({
          where: { id: data.parentDocId },
          select: { id: true },
        });
        if (!parent) {
          throw new BadRequestException(
            `Parent document "${data.parentDocId}" does not exist`,
          );
        }
      }

      const companySnapshot = await this.getValidatedCompanySnapshot(tx);
      const docNumber = await this.documentNumberService.allocate(
        tx,
        data.docType,
        issueDate,
      );

      const created = await tx.document.create({
        data: {
          docNumber,
          docType: data.docType,
          status: "DRAFT",
          parentDocId: data.parentDocId ?? null,
          issueDate,
          salesRepName: data.salesRepName,
          customerName: data.customerName,
          customerAddress: data.customerAddress,
          siteAddress: data.siteAddress ?? null,
          customerAttn: data.customerAttn ?? null,
          customerTel: data.customerTel ?? null,
          customerEmail: data.customerEmail ?? null,
          companySnapshotJson: companySnapshot as unknown as Prisma.InputJsonValue,
          subtotalCents: totals.subtotalCents,
          discountCents: totals.discountCents,
          totalCents: totals.totalCents,
          validityTerms: data.validityTerms ?? companySnapshot.defaultValidityTerms,
          deliveryTerms: data.deliveryTerms ?? companySnapshot.defaultDeliveryTerms,
          paymentTerms: data.paymentTerms ?? companySnapshot.defaultPaymentTerms,
          notes: data.notes ?? null,
          createdById: userId,
          items: {
            create: totals.items.map((item) => ({
              productId: item.productId,
              itemType: item.itemType,
              sortOrder: item.sortOrder,
              description: item.description,
              dimensionsText: item.dimensionsText,
              quantity: item.quantity,
              unit: item.unit,
              unitPriceCents: item.unitPriceCents,
              lineTotalCents: item.lineTotalCents,
            })),
          },
        },
        include: DOCUMENT_DETAIL_INCLUDE,
      });

      return created;
    });
  }

  async list(query: ListDocumentsQuery) {
    const where: Prisma.DocumentWhereInput = {
      ...(query.docType ? { docType: query.docType } : {}),
      ...(query.status ? { status: query.status } : {}),
      ...(query.q
        ? {
            OR: [
              { docNumber: { contains: query.q, mode: "insensitive" } },
              { customerName: { contains: query.q, mode: "insensitive" } },
              { salesRepName: { contains: query.q, mode: "insensitive" } },
              { customerAttn: { contains: query.q, mode: "insensitive" } },
              { siteAddress: { contains: query.q, mode: "insensitive" } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.document.findMany({
        where,
        include: {
          parentDoc: { select: DOC_BRIEF_SELECT },
          childDocs: {
            select: DOC_BRIEF_SELECT,
            orderBy: { createdAt: "asc" },
          },
          createdBy: {
            select: { id: true, name: true, email: true, role: true },
          },
          _count: { select: { items: true } },
        },
        orderBy: [{ issueDate: "desc" }, { createdAt: "desc" }],
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
      }),
      this.prisma.document.count({ where }),
    ]);

    return {
      items,
      total,
      page: query.page,
      pageSize: query.pageSize,
    };
  }

  async getById(id: string) {
    const doc = await this.prisma.document.findUnique({
      where: { id },
      include: DOCUMENT_DETAIL_INCLUDE,
    });

    if (!doc) {
      throw new NotFoundException(`Document "${id}" not found`);
    }

    return doc;
  }

  async updateDraft(id: string, data: UpdateDocumentData) {
    return this.prisma.$transaction(async (tx) => {
      const locked = await tx.$queryRaw<Array<{ id: string }>>`
        SELECT id FROM documents WHERE id = ${id} FOR UPDATE
      `;
      if (!locked[0]) {
        throw new NotFoundException(`Document "${id}" not found`);
      }

      const existing = await tx.document.findUnique({
        where: { id },
        include: {
          items: { orderBy: { sortOrder: "asc" } },
        },
      });
      if (!existing) {
        throw new NotFoundException(`Document "${id}" not found`);
      }

      if (existing.status !== "DRAFT") {
        throw new ConflictException(
          `Document is ${existing.status}; amounts/items are immutable. Void it or create a revision (POST /documents/:id/revise)`,
        );
      }

      const itemsForCalc: DocumentItemInput[] = data.items
        ? data.items
        : existing.items.map((item) => this.toDocumentItemInput(item));
      const nextDiscountCents = data.discountCents ?? existing.discountCents;
      const totals = this.computeTotalsOrThrow(itemsForCalc, nextDiscountCents);

      if (data.items) {
        await this.verifyProductIdsExist(tx, totals.items);
        await tx.documentItem.deleteMany({
          where: { documentId: id },
        });
        await tx.documentItem.createMany({
          data: totals.items.map((item) => ({
            documentId: id,
            productId: item.productId,
            itemType: item.itemType,
            sortOrder: item.sortOrder,
            description: item.description,
            dimensionsText: item.dimensionsText,
            quantity: item.quantity,
            unit: item.unit,
            unitPriceCents: item.unitPriceCents,
            lineTotalCents: item.lineTotalCents,
          })),
        });
      }

      return tx.document.update({
        where: { id },
        data: {
          ...(data.issueDate !== undefined ? { issueDate: data.issueDate } : {}),
          ...(data.salesRepName !== undefined ? { salesRepName: data.salesRepName } : {}),
          ...(data.customerName !== undefined ? { customerName: data.customerName } : {}),
          ...(data.customerAddress !== undefined
            ? { customerAddress: data.customerAddress }
            : {}),
          ...(data.siteAddress !== undefined ? { siteAddress: data.siteAddress } : {}),
          ...(data.customerAttn !== undefined ? { customerAttn: data.customerAttn } : {}),
          ...(data.customerTel !== undefined ? { customerTel: data.customerTel } : {}),
          ...(data.customerEmail !== undefined
            ? { customerEmail: data.customerEmail }
            : {}),
          ...(data.validityTerms !== undefined
            ? { validityTerms: data.validityTerms }
            : {}),
          ...(data.deliveryTerms !== undefined
            ? { deliveryTerms: data.deliveryTerms }
            : {}),
          ...(data.paymentTerms !== undefined ? { paymentTerms: data.paymentTerms } : {}),
          ...(data.notes !== undefined ? { notes: data.notes } : {}),
          subtotalCents: totals.subtotalCents,
          discountCents: totals.discountCents,
          totalCents: totals.totalCents,
        },
        include: DOCUMENT_DETAIL_INCLUDE,
      });
    });
  }

  async updateStatus(id: string, nextStatus: DocStatus) {
    return this.prisma.$transaction(async (tx) => {
      const locked = await tx.$queryRaw<
        Array<{ id: string; doc_type: DocType; status: DocStatus }>
      >`
        SELECT id, doc_type, status FROM documents WHERE id = ${id} FOR UPDATE
      `;
      const row = locked[0];
      if (!row) {
        throw new NotFoundException(`Document "${id}" not found`);
      }

      assertValidStatusTransition(row.doc_type, row.status, nextStatus);

      return tx.document.update({
        where: { id },
        data: { status: nextStatus },
        include: DOCUMENT_DETAIL_INCLUDE,
      });
    });
  }

  async convert(id: string, userId: string) {
    return this.prisma.$transaction(async (tx) => {
      const locked = await tx.$queryRaw<Array<{ id: string }>>`
        SELECT id FROM documents WHERE id = ${id} FOR UPDATE
      `;
      if (!locked[0]) {
        throw new NotFoundException(`Document "${id}" not found`);
      }

      const source = await tx.document.findUnique({
        where: { id },
        include: {
          items: { orderBy: { sortOrder: "asc" } },
        },
      });
      if (!source) {
        throw new NotFoundException(`Document "${id}" not found`);
      }

      let targetDocType: DocType;
      let targetStatus: DocStatus;
      let nextSourceStatus: DocStatus;

      if (source.docType === "QUOTATION") {
        targetDocType = "INVOICE";
        targetStatus = "SENT";
        nextSourceStatus = "CONVERTED";
      } else if (source.docType === "INVOICE") {
        targetDocType = "RECEIPT";
        targetStatus = "PAID";
        nextSourceStatus = "PAID";
      } else {
        throw new BadRequestException("RECEIPT documents cannot be converted further");
      }

      if (source.status !== "SENT" && source.status !== "ACCEPTED") {
        throw new ConflictException(
          `Only SENT or ACCEPTED ${source.docType} documents can be converted (current status: ${source.status})`,
        );
      }

      const existingChild = await tx.document.findFirst({
        where: {
          parentDocId: source.id,
          docType: targetDocType,
          status: { not: "VOID" },
        },
        select: { id: true, docNumber: true },
      });
      if (existingChild) {
        throw new ConflictException(
          `A non-VOID ${targetDocType} (${existingChild.docNumber}) already exists for this document`,
        );
      }

      const sourceItemInputs = source.items.map((item) => this.toDocumentItemInput(item));
      const verifiedTotals = calculateDocumentTotals(
        sourceItemInputs,
        source.discountCents,
      );

      if (
        verifiedTotals.subtotalCents !== source.subtotalCents ||
        verifiedTotals.discountCents !== source.discountCents ||
        verifiedTotals.totalCents !== source.totalCents
      ) {
        throw new InternalServerErrorException(
          `Document total integrity check failed during conversion for ${source.docNumber}`,
        );
      }

      const now = new Date();
      const newDocNumber = await this.documentNumberService.allocate(
        tx,
        targetDocType,
        now,
      );

      const childDoc = await tx.document.create({
        data: {
          docNumber: newDocNumber,
          docType: targetDocType,
          status: targetStatus,
          parentDocId: source.id,
          issueDate: now,
          salesRepName: source.salesRepName,
          customerName: source.customerName,
          customerAddress: source.customerAddress,
          siteAddress: source.siteAddress,
          customerAttn: source.customerAttn,
          customerTel: source.customerTel,
          customerEmail: source.customerEmail,
          companySnapshotJson: source.companySnapshotJson as Prisma.InputJsonValue,
          subtotalCents: source.subtotalCents,
          discountCents: source.discountCents,
          totalCents: source.totalCents,
          validityTerms: source.validityTerms,
          deliveryTerms: source.deliveryTerms,
          paymentTerms: source.paymentTerms,
          notes: source.notes,
          createdById: userId,
          items: {
            create: source.items.map((item) => ({
              productId: item.productId,
              itemType: item.itemType,
              sortOrder: item.sortOrder,
              description: item.description,
              dimensionsText: item.dimensionsText,
              quantity: item.quantity,
              unit: item.unit,
              unitPriceCents: item.unitPriceCents,
              lineTotalCents: item.lineTotalCents,
            })),
          },
        },
        include: DOCUMENT_DETAIL_INCLUDE,
      });

      await tx.document.update({
        where: { id: source.id },
        data: { status: nextSourceStatus },
      });

      return tx.document.findUniqueOrThrow({
        where: { id: childDoc.id },
        include: DOCUMENT_DETAIL_INCLUDE,
      });
    });
  }

  async revise(id: string, userId: string) {
    return this.prisma.$transaction(async (tx) => {
      const source = await tx.document.findUnique({
        where: { id },
        include: {
          items: { orderBy: { sortOrder: "asc" } },
        },
      });
      if (!source) {
        throw new NotFoundException(`Document "${id}" not found`);
      }

      if (source.status === "DRAFT") {
        throw new ConflictException(
          "DRAFT documents can be edited directly via PATCH /documents/:id without creating a revision",
        );
      }

      const now = new Date();
      const companySnapshot = await this.getValidatedCompanySnapshot(tx);
      const newDocNumber = await this.documentNumberService.allocate(
        tx,
        source.docType,
        now,
      );

      return tx.document.create({
        data: {
          docNumber: newDocNumber,
          docType: source.docType,
          status: "DRAFT",
          parentDocId: source.id,
          issueDate: now,
          salesRepName: source.salesRepName,
          customerName: source.customerName,
          customerAddress: source.customerAddress,
          siteAddress: source.siteAddress,
          customerAttn: source.customerAttn,
          customerTel: source.customerTel,
          customerEmail: source.customerEmail,
          companySnapshotJson: companySnapshot as unknown as Prisma.InputJsonValue,
          subtotalCents: source.subtotalCents,
          discountCents: source.discountCents,
          totalCents: source.totalCents,
          validityTerms: source.validityTerms,
          deliveryTerms: source.deliveryTerms,
          paymentTerms: source.paymentTerms,
          notes: source.notes,
          createdById: userId,
          items: {
            create: source.items.map((item) => ({
              productId: item.productId,
              itemType: item.itemType,
              sortOrder: item.sortOrder,
              description: item.description,
              dimensionsText: item.dimensionsText,
              quantity: item.quantity,
              unit: item.unit,
              unitPriceCents: item.unitPriceCents,
              lineTotalCents: item.lineTotalCents,
            })),
          },
        },
        include: DOCUMENT_DETAIL_INCLUDE,
      });
    });
  }
}
