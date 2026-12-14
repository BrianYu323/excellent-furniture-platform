import { describe, expect, it } from "vitest";
import {
  AiProductDraftOutputSchema,
  AiRfqDraftOutputSchema,
  CreateDocumentSchema,
  DEFAULT_COMPANY_PROFILE,
  calculateDocumentTotals,
  formatDocumentNumber,
  formatHkdFromCents,
  type DocumentItemInput,
} from "../index";

describe("calculateDocumentTotals", () => {
  it("matches the exact reference quotation (SQ 2026-018611 = HK$7,200) and preserves sortOrder", () => {
    const unsortedItems: DocumentItemInput[] = [
      {
        itemType: "SERVICE",
        sortOrder: 4,
        description: "Supply Labour and Wall Mount Fixer to Fixed the Panel on the Wall",
        quantity: 1,
        unit: "Job.",
        unitPriceCents: 30000,
      },
      {
        itemType: "PRODUCT",
        sortOrder: 1,
        description: "Clear Glass / Frosted Glass / Fabric / Metal Panel",
        dimensionsText: "Size : 1000 W x 1800 H mm",
        quantity: 1,
        unit: "no.",
        unitPriceCents: 140000,
      },
      {
        itemType: "NOTE",
        sortOrder: 0,
        description: "40 mm Thick Office Panel",
      },
      {
        itemType: "NOTE",
        sortOrder: 3,
        description:
          "Frame & Metal Panel Color : White\nFabric Color : Light Blue ( To be confirmed )",
        quantity: null,
        unit: null,
        unitPriceCents: null,
      },
      {
        itemType: "PRODUCT",
        sortOrder: 2,
        description: "Frosted Glass / Fabric / Metal Panel",
        dimensionsText: "Size : 1000 W x 1500 H mm",
        quantity: 5,
        unit: "nos.",
        unitPriceCents: 110000,
      },
    ];

    const result = calculateDocumentTotals(unsortedItems);

    expect(result.subtotalCents).toBe(720000);
    expect(result.discountCents).toBe(0);
    expect(result.totalCents).toBe(720000);
    expect(formatHkdFromCents(result.totalCents)).toBe("HK$7,200");

    expect(result.items.map((i) => i.sortOrder)).toEqual([0, 1, 2, 3, 4]);
    expect(result.items[0]?.lineTotalCents).toBeNull();
    expect(result.items[0]?.quantity).toBeNull();
    expect(result.items[0]?.unitPriceCents).toBeNull();
    expect(result.items[1]?.lineTotalCents).toBe(140000);
    expect(result.items[2]?.lineTotalCents).toBe(550000);
    expect(result.items[3]?.lineTotalCents).toBeNull();
    expect(result.items[4]?.lineTotalCents).toBe(30000);
  });

  it("applies valid integer discounts", () => {
    const result = calculateDocumentTotals(
      [
        {
          itemType: "PRODUCT",
          sortOrder: 0,
          description: "40 mm Office Panel",
          quantity: 2,
          unit: "nos.",
          unitPriceCents: 100000,
        },
      ],
      25000,
    );

    expect(result.subtotalCents).toBe(200000);
    expect(result.discountCents).toBe(25000);
    expect(result.totalCents).toBe(175000);
    expect(formatHkdFromCents(result.totalCents)).toBe("HK$1,750");
  });

  it("rejects negative or non-integer discounts and discounts exceeding subtotal", () => {
    const items: DocumentItemInput[] = [
      {
        itemType: "PRODUCT",
        sortOrder: 0,
        description: "Panel",
        quantity: 1,
        unit: "no.",
        unitPriceCents: 100000,
      },
    ];

    expect(() => calculateDocumentTotals(items, -1)).toThrow(RangeError);
    expect(() => calculateDocumentTotals(items, 100.5)).toThrow(RangeError);
    expect(() => calculateDocumentTotals(items, 100001)).toThrow(RangeError);
  });

  it("rejects NOTE rows with price or quantity, and PRODUCT/SERVICE rows with invalid quantity or price", () => {
    expect(() =>
      calculateDocumentTotals([
        {
          itemType: "NOTE",
          sortOrder: 0,
          description: "Note with illegal price",
          unitPriceCents: 100,
        } as unknown as DocumentItemInput,
      ]),
    ).toThrow();

    expect(() =>
      calculateDocumentTotals([
        {
          itemType: "PRODUCT",
          sortOrder: 0,
          description: "Panel",
          quantity: 0,
          unit: "no.",
          unitPriceCents: 10000,
        },
      ]),
    ).toThrow();

    expect(() =>
      calculateDocumentTotals([
        {
          itemType: "SERVICE",
          sortOrder: 0,
          description: "Install",
          quantity: 1,
          unit: "Job.",
          unitPriceCents: -50,
        },
      ]),
    ).toThrow();
  });
});

describe("formatDocumentNumber and formatHkdFromCents", () => {
  it("formats SQ, INV, REC numbers with 6-digit zero padding", () => {
    expect(formatDocumentNumber("QUOTATION", 2026, 18611)).toBe("SQ 2026-018611");
    expect(formatDocumentNumber("INVOICE", 2026, 42)).toBe("INV 2026-000042");
    expect(formatDocumentNumber("RECEIPT", 2026, 7)).toBe("REC 2026-000007");
  });

  it("formats HKD cents accurately without float rounding", () => {
    expect(formatHkdFromCents(0)).toBe("HK$0");
    expect(formatHkdFromCents(30000)).toBe("HK$300");
    expect(formatHkdFromCents(720000)).toBe("HK$7,200");
    expect(formatHkdFromCents(720050)).toBe("HK$7,200.50");
    expect(formatHkdFromCents(720005)).toBe("HK$7,200.05");
    expect(() => formatHkdFromCents(12.34)).toThrow(RangeError);
  });
});

describe("Zod contracts and company defaults", () => {
  it("exports PDF-grounded company profile defaults", () => {
    expect(DEFAULT_COMPANY_PROFILE.nameEn).toBe("EXCELLENT OFFICE FURNITURE LIMITED");
    expect(DEFAULT_COMPANY_PROFILE.phone).toBe("2545 0405");
    expect(DEFAULT_COMPANY_PROFILE.nameZh).toBe("卓越");
  });

  it("validates CreateDocumentSchema with separate siteAddress", () => {
    const parsed = CreateDocumentSchema.parse({
      docType: "QUOTATION",
      salesRepName: "Sam Yu",
      customerName: "Sample University Client",
      customerAddress: "Room 806, Sample Campus, Hung Hom, Kowloon.",
      siteAddress: "PQ 719",
      items: [
        {
          itemType: "NOTE",
          sortOrder: 0,
          description: "40 mm Thick Office Panel",
        },
        {
          itemType: "PRODUCT",
          sortOrder: 1,
          description: "Clear Glass / Frosted Glass / Fabric / Metal Panel",
          dimensionsText: "Size : 1000 W x 1800 H mm",
          quantity: 1,
          unit: "no.",
          unitPriceCents: 140000,
        },
      ],
    });

    expect(parsed.siteAddress).toBe("PQ 719");
    expect(parsed.discountCents).toBe(0);
  });

  it("validates AI RFQ and AI Product draft output schemas", () => {
    const rfq = AiRfqDraftOutputSchema.parse({
      customerName: "Sample Co. Ltd.",
      siteAddress: "Room 1201, Kwun Tong",
      items: [
        {
          itemType: "PRODUCT",
          description: "40mm Office Panel",
          dimensionsText: "1000 W x 1500 H mm",
          quantity: 5,
          unit: "nos.",
          confidence: 0.92,
        },
      ],
      clarificationQuestions: ["Confirm fabric color"],
      summary: "5 office panels for Kwun Tong site",
      confidence: 0.9,
    });
    expect(rfq.items).toHaveLength(1);

    const product = AiProductDraftOutputSchema.parse({
      titleEn: "40 mm Thick Office Panel",
      category: "Office Partitions",
      descriptionEn: "Modular 40 mm thick glass, fabric, and metal office partition panel.",
      dimensionsText: "1000 W x 1800 H mm",
      materials: ["Clear Glass", "Frosted Glass", "Fabric", "Metal"],
      colors: ["White", "Light Blue"],
      confidence: 0.88,
    });
    expect(product.suggestedUnit).toBe("no.");
  });
});
