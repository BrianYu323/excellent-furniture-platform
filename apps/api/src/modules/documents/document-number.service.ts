import { Injectable, InternalServerErrorException } from "@nestjs/common";
import type { Prisma } from "@prisma/client";
import { type DocType, formatDocumentNumber } from "@repo/shared";
import { randomUUID } from "node:crypto";

const HK_YEAR_FORMATTER = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Hong_Kong",
  year: "numeric",
});

/**
 * Concurrency-safe PostgreSQL document number allocator using SELECT ... FOR UPDATE.
 */
@Injectable()
export class DocumentNumberService {
  getHongKongYear(issueDate: Date): number {
    const year = Number(HK_YEAR_FORMATTER.format(issueDate));
    if (!Number.isInteger(year) || year < 1900 || year > 9999) {
      throw new InternalServerErrorException(
        `Invalid Hong Kong year derived from issueDate: ${issueDate.toISOString()}`,
      );
    }
    return year;
  }

  async allocate(
    tx: Prisma.TransactionClient,
    docType: DocType,
    issueDate: Date,
  ): Promise<string> {
    const year = this.getHongKongYear(issueDate);
    const seedId = randomUUID();

    await tx.$executeRaw`
      INSERT INTO document_sequences (id, doc_type, year, last_value, updated_at)
      VALUES (${seedId}, ${docType}::"DocType", ${year}, 0, NOW())
      ON CONFLICT (doc_type, year) DO NOTHING
    `;

    const rows = await tx.$queryRaw<Array<{ id: string; last_value: number }>>`
      SELECT id, last_value
      FROM document_sequences
      WHERE doc_type = ${docType}::"DocType" AND year = ${year}
      FOR UPDATE
    `;

    const row = rows[0];
    if (!row) {
      throw new InternalServerErrorException(
        `Failed to lock document sequence for ${docType} ${year}`,
      );
    }

    const nextValue = Number(row.last_value) + 1;

    await tx.$executeRaw`
      UPDATE document_sequences
      SET last_value = last_value + 1, updated_at = NOW()
      WHERE id = ${row.id}
    `;

    return formatDocumentNumber(docType, year, nextValue);
  }
}
