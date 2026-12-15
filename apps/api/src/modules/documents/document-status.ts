import { ConflictException } from "@nestjs/common";
import type { DocStatus, DocType } from "@prisma/client";

export const TERMINAL_DOCUMENT_STATUSES: ReadonlySet<DocStatus> = new Set([
  "CONVERTED",
  "PAID",
  "VOID",
  "REJECTED",
]);

/**
 * Returns the allowed manual status transitions via PATCH /documents/:id/status.
 * CONVERTED is exclusively set by POST /documents/:id/convert.
 */
export function getAllowedNextStatuses(
  docType: DocType,
  currentStatus: DocStatus,
): readonly DocStatus[] {
  if (TERMINAL_DOCUMENT_STATUSES.has(currentStatus)) {
    return [];
  }

  switch (currentStatus) {
    case "DRAFT":
      return ["SENT", "VOID"];
    case "SENT":
      return docType === "INVOICE"
        ? ["ACCEPTED", "REJECTED", "VOID", "PAID"]
        : ["ACCEPTED", "REJECTED", "VOID"];
    case "ACCEPTED":
      return docType === "INVOICE" ? ["VOID", "PAID"] : ["VOID"];
    default:
      return [];
  }
}

/**
 * Validates a manual document status transition and throws 409 Conflict if disallowed.
 */
export function assertValidStatusTransition(
  docType: DocType,
  currentStatus: DocStatus,
  nextStatus: DocStatus,
): void {
  if (nextStatus === "CONVERTED") {
    throw new ConflictException(
      "Status CONVERTED can only be set by POST /documents/:id/convert",
    );
  }

  const allowed = getAllowedNextStatuses(docType, currentStatus);
  if (!allowed.includes(nextStatus)) {
    throw new ConflictException(
      `Cannot transition ${docType} from ${currentStatus} to ${nextStatus}`,
    );
  }
}
