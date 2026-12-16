/**
 * Pure integer-string conversion between HKD display input (e.g. "1,400.50")
 * and integer HKD cents (e.g. 140050). Never uses floating-point arithmetic.
 */
export function hkdInputToCents(raw: string): number | null {
  const cleaned = raw
    .trim()
    .replace(/^HK\$/i, "")
    .replace(/^\$/, "")
    .replace(/[,\s]/g, "");

  if (!cleaned) {
    return null;
  }

  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) {
    return null;
  }

  const [wholePart, fracPart = ""] = cleaned.split(".");
  const dollars = Number.parseInt(wholePart, 10);
  const cents = Number.parseInt(fracPart.padEnd(2, "0"), 10);
  const total = dollars * 100 + cents;

  if (!Number.isSafeInteger(total) || total < 0) {
    return null;
  }

  return total;
}

/**
 * Formats integer cents to an editable HKD numeric string without floating-point math.
 */
export function centsToHkdInput(cents: number): string {
  if (!Number.isSafeInteger(cents)) {
    return "0";
  }

  const abs = Math.abs(cents);
  const dollars = Math.trunc(abs / 100);
  const remainder = abs % 100;
  const sign = cents < 0 ? "-" : "";

  if (remainder === 0) {
    return `${sign}${dollars}`;
  }

  return `${sign}${dollars}.${String(remainder).padStart(2, "0")}`;
}
