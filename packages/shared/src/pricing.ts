import { DOC_PREFIX_MAP, type DocType } from "./constants";
import {
  DocumentItemInputSchema,
  type DocumentItemInput,
  type NormalizedDocumentItemInput,
} from "./schemas";

export type CalculatedDocumentItem = NormalizedDocumentItemInput & {
  lineTotalCents: number | null;
};

export interface DocumentTotalsResult {
  items: CalculatedDocumentItem[];
  subtotalCents: number;
  discountCents: number;
  totalCents: number;
}

/**
 * Deterministically validates line items, sorts by sortOrder, and calculates
 * integer HKD cent totals. Never uses floating-point arithmetic.
 */
export function calculateDocumentTotals(
  items: readonly DocumentItemInput[],
  discountCents = 0,
): DocumentTotalsResult {
  if (!Number.isSafeInteger(discountCents) || discountCents < 0) {
    throw new RangeError("discountCents must be a non-negative safe integer");
  }

  const parsedItems = items.map((item) => DocumentItemInputSchema.parse(item));
  const sortedItems = [...parsedItems].sort((a, b) => a.sortOrder - b.sortOrder);

  let subtotalCents = 0;

  const calculatedItems: CalculatedDocumentItem[] = sortedItems.map((item) => {
    if (item.itemType === "NOTE") {
      return {
        ...item,
        lineTotalCents: null,
      };
    }

    const lineTotalCents = item.quantity * item.unitPriceCents;
    if (!Number.isSafeInteger(lineTotalCents)) {
      throw new RangeError("Line total exceeds safe integer range");
    }

    subtotalCents += lineTotalCents;
    if (!Number.isSafeInteger(subtotalCents)) {
      throw new RangeError("Subtotal exceeds safe integer range");
    }

    return {
      ...item,
      lineTotalCents,
    };
  });

  if (discountCents > subtotalCents) {
    throw new RangeError("discountCents cannot exceed subtotalCents");
  }

  const totalCents = subtotalCents - discountCents;

  return {
    items: calculatedItems,
    subtotalCents,
    discountCents,
    totalCents,
  };
}

/**
 * Formats canonical document reference numbers (e.g. "SQ 2026-018611").
 */
export function formatDocumentNumber(
  docType: DocType,
  year: number,
  sequenceValue: number,
): string {
  if (!Number.isInteger(year) || year < 1900 || year > 9999) {
    throw new RangeError("year must be a 4-digit integer");
  }
  if (!Number.isInteger(sequenceValue) || sequenceValue <= 0) {
    throw new RangeError("sequenceValue must be a positive integer");
  }

  const prefix = DOC_PREFIX_MAP[docType];
  const paddedSeq = String(sequenceValue).padStart(6, "0");
  return `${prefix} ${year}-${paddedSeq}`;
}

/**
 * Formats integer HKD cents without floating-point arithmetic.
 * Whole-dollar values render without decimals (e.g. 720000 -> "HK$7,200").
 */
export function formatHkdFromCents(cents: number): string {
  if (!Number.isSafeInteger(cents)) {
    throw new RangeError("cents must be a safe integer");
  }

  const isNegative = cents < 0;
  const absCents = Math.abs(cents);
  const dollars = Math.trunc(absCents / 100);
  const remainderCents = absCents % 100;

  const formattedDollars = dollars.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const sign = isNegative ? "-" : "";

  if (remainderCents === 0) {
    return `${sign}HK$${formattedDollars}`;
  }

  return `${sign}HK$${formattedDollars}.${String(remainderCents).padStart(2, "0")}`;
}
