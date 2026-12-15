import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import type { Prisma } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import type {
  CreateInquiryInput,
  ListAdminInquiriesQuery,
  UpdateInquiryInput,
} from "./inquiries.schemas";

const LINKED_DOC_SELECT = {
  id: true,
  docNumber: true,
  docType: true,
  status: true,
  issueDate: true,
  totalCents: true,
} as const;

@Injectable()
export class InquiriesService {
  constructor(private readonly prisma: PrismaService) {}

  async createPublic(input: CreateInquiryInput) {
    const inquiry = await this.prisma.inquiry.create({
      data: {
        companyName: input.companyName ?? null,
        contactName: input.contactName,
        contactEmail: input.contactEmail ?? null,
        contactPhone: input.contactPhone ?? null,
        siteAddress: input.siteAddress ?? null,
        message: input.message,
      },
      select: {
        id: true,
        status: true,
        createdAt: true,
      },
    });

    return inquiry;
  }

  async listAdmin(query: ListAdminInquiriesQuery) {
    const where: Prisma.InquiryWhereInput = {
      ...(query.status ? { status: query.status } : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.inquiry.findMany({
        where,
        include: {
          linkedDoc: { select: LINKED_DOC_SELECT },
        },
        orderBy: { createdAt: "desc" },
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
      }),
      this.prisma.inquiry.count({ where }),
    ]);

    return {
      items,
      total,
      page: query.page,
      pageSize: query.pageSize,
    };
  }

  async getAdminById(id: string) {
    const inquiry = await this.prisma.inquiry.findUnique({
      where: { id },
      include: {
        linkedDoc: { select: LINKED_DOC_SELECT },
      },
    });

    if (!inquiry) {
      throw new NotFoundException(`Inquiry "${id}" not found`);
    }

    return inquiry;
  }

  async updateAdmin(id: string, input: UpdateInquiryInput) {
    const existing = await this.prisma.inquiry.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) {
      throw new NotFoundException(`Inquiry "${id}" not found`);
    }

    if (input.linkedDocId !== undefined && input.linkedDocId !== null) {
      const doc = await this.prisma.document.findUnique({
        where: { id: input.linkedDocId },
        select: { id: true },
      });
      if (!doc) {
        throw new BadRequestException(
          `Linked document "${input.linkedDocId}" does not exist`,
        );
      }
    }

    return this.prisma.inquiry.update({
      where: { id },
      data: {
        ...(input.status !== undefined ? { status: input.status } : {}),
        ...(input.linkedDocId !== undefined ? { linkedDocId: input.linkedDocId } : {}),
      },
      include: {
        linkedDoc: { select: LINKED_DOC_SELECT },
      },
    });
  }
}
