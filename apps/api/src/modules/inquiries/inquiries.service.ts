import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { createHmac, randomInt, randomUUID, timingSafeEqual } from "node:crypto";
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
  private readonly usedNonces = new Map<string, number>();

  constructor(private readonly prisma: PrismaService) {}

  private getChallengeSecret(): string {
    return (
      process.env.INQUIRY_CAPTCHA_SECRET?.trim() ||
      process.env.JWT_SECRET?.trim() ||
      "dev-inquiry-captcha-secret"
    );
  }

  private signPayload(payloadB64: string): string {
    return createHmac("sha256", this.getChallengeSecret())
      .update(payloadB64)
      .digest("base64url");
  }

  private pruneExpiredNonces(now: number): void {
    for (const [nonce, expiresAt] of this.usedNonces.entries()) {
      if (expiresAt <= now) {
        this.usedNonces.delete(nonce);
      }
    }
  }

  createChallenge(): {
    challengeToken: string;
    question: string;
    expiresAt: string;
  } {
    const a = randomInt(3, 16);
    const b = randomInt(2, 13);
    const useSubtraction = randomInt(0, 2) === 1 && a > b;
    const expectedAnswer = useSubtraction ? a - b : a + b;
    const question = useSubtraction ? `${a} - ${b} = ?` : `${a} + ${b} = ?`;
    const expiresAt = Date.now() + 10 * 60 * 1000;
    const payload = {
      a: expectedAnswer,
      n: randomUUID(),
      e: expiresAt,
    };
    const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
    const sigB64 = this.signPayload(payloadB64);

    return {
      challengeToken: `${payloadB64}.${sigB64}`,
      question,
      expiresAt: new Date(expiresAt).toISOString(),
    };
  }

  private verifyHumanChallenge(input: CreateInquiryInput): void {
    if (input.website && input.website.trim().length > 0) {
      throw new BadRequestException("Automated submission rejected.");
    }

    const parts = input.challengeToken.split(".");
    if (parts.length !== 2 || !parts[0] || !parts[1]) {
      throw new BadRequestException("Human verification failed or expired. Please try again.");
    }

    const [payloadB64, providedSig] = parts;
    const expectedSig = this.signPayload(payloadB64);
    const providedBuf = Buffer.from(providedSig, "utf8");
    const expectedBuf = Buffer.from(expectedSig, "utf8");

    if (
      providedBuf.length !== expectedBuf.length ||
      !timingSafeEqual(providedBuf, expectedBuf)
    ) {
      throw new BadRequestException("Human verification failed or expired. Please try again.");
    }

    let parsed: { a?: unknown; n?: unknown; e?: unknown };
    try {
      parsed = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as {
        a?: unknown;
        n?: unknown;
        e?: unknown;
      };
    } catch {
      throw new BadRequestException("Human verification failed or expired. Please try again.");
    }

    const now = Date.now();
    this.pruneExpiredNonces(now);

    if (
      typeof parsed.a !== "number" ||
      typeof parsed.n !== "string" ||
      typeof parsed.e !== "number" ||
      parsed.e < now ||
      this.usedNonces.has(parsed.n)
    ) {
      throw new BadRequestException("Human verification failed or expired. Please try again.");
    }

    if (input.challengeAnswer !== String(parsed.a)) {
      throw new BadRequestException("Human verification failed or expired. Please try again.");
    }

    this.usedNonces.set(parsed.n, parsed.e);
  }

  async createPublic(input: CreateInquiryInput) {
    this.verifyHumanChallenge(input);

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
