import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import {
  DEFAULT_COMPANY_PROFILE,
  calculateDocumentTotals,
  formatDocumentNumber,
  formatHkdFromCents,
  type DocumentItemInput,
} from "@repo/shared";

const prisma = new PrismaClient();

async function main(): Promise<void> {
  // 1. Idempotently upsert default CompanyProfile matching the reference PDF
  const companyProfile = await prisma.companyProfile.upsert({
    where: { code: DEFAULT_COMPANY_PROFILE.code },
    update: {
      nameEn: DEFAULT_COMPANY_PROFILE.nameEn,
      nameLegalEn: DEFAULT_COMPANY_PROFILE.nameLegalEn,
      nameZh: DEFAULT_COMPANY_PROFILE.nameZh,
      chopTextEn: DEFAULT_COMPANY_PROFILE.chopTextEn,
      phone: DEFAULT_COMPANY_PROFILE.phone,
      addressEn: DEFAULT_COMPANY_PROFILE.addressEn,
      currency: DEFAULT_COMPANY_PROFILE.currency,
      currencyNote: DEFAULT_COMPANY_PROFILE.currencyNote,
      defaultValidityTerms: DEFAULT_COMPANY_PROFILE.defaultValidityTerms,
      defaultDeliveryTerms: DEFAULT_COMPANY_PROFILE.defaultDeliveryTerms,
      defaultPaymentTerms: DEFAULT_COMPANY_PROFILE.defaultPaymentTerms,
      authorizedSignLabel: DEFAULT_COMPANY_PROFILE.authorizedSignLabel,
      customerAcceptLabel: DEFAULT_COMPANY_PROFILE.customerAcceptLabel,
      customerSignLabel: DEFAULT_COMPANY_PROFILE.customerSignLabel,
    },
    create: {
      code: DEFAULT_COMPANY_PROFILE.code,
      nameEn: DEFAULT_COMPANY_PROFILE.nameEn,
      nameLegalEn: DEFAULT_COMPANY_PROFILE.nameLegalEn,
      nameZh: DEFAULT_COMPANY_PROFILE.nameZh,
      chopTextEn: DEFAULT_COMPANY_PROFILE.chopTextEn,
      phone: DEFAULT_COMPANY_PROFILE.phone,
      addressEn: DEFAULT_COMPANY_PROFILE.addressEn,
      currency: DEFAULT_COMPANY_PROFILE.currency,
      currencyNote: DEFAULT_COMPANY_PROFILE.currencyNote,
      defaultValidityTerms: DEFAULT_COMPANY_PROFILE.defaultValidityTerms,
      defaultDeliveryTerms: DEFAULT_COMPANY_PROFILE.defaultDeliveryTerms,
      defaultPaymentTerms: DEFAULT_COMPANY_PROFILE.defaultPaymentTerms,
      authorizedSignLabel: DEFAULT_COMPANY_PROFILE.authorizedSignLabel,
      customerAcceptLabel: DEFAULT_COMPANY_PROFILE.customerAcceptLabel,
      customerSignLabel: DEFAULT_COMPANY_PROFILE.customerSignLabel,
    },
  });

  // 2. Idempotently upsert sample Product records for the 40 mm office panels
  const tallPanel = await prisma.product.upsert({
    where: { sku: "EX-PNL-40-1000X1800" },
    update: {
      slug: "40mm-office-panel-1000x1800",
      titleEn: "40 mm Thick Office Panel (Clear Glass / Frosted Glass / Fabric / Metal)",
      category: "Office Partitions",
      descriptionEn: "Clear Glass / Frosted Glass / Fabric / Metal Panel",
      dimensionsText: "Size : 1000 W x 1800 H mm",
      materials: ["Clear Glass", "Frosted Glass", "Fabric", "Metal"],
      colors: ["White", "Light Blue"],
      unit: "no.",
      unitPriceCents: 140000,
      status: "ACTIVE",
    },
    create: {
      sku: "EX-PNL-40-1000X1800",
      slug: "40mm-office-panel-1000x1800",
      titleEn: "40 mm Thick Office Panel (Clear Glass / Frosted Glass / Fabric / Metal)",
      category: "Office Partitions",
      descriptionEn: "Clear Glass / Frosted Glass / Fabric / Metal Panel",
      dimensionsText: "Size : 1000 W x 1800 H mm",
      materials: ["Clear Glass", "Frosted Glass", "Fabric", "Metal"],
      colors: ["White", "Light Blue"],
      unit: "no.",
      unitPriceCents: 140000,
      status: "ACTIVE",
    },
  });

  const midPanel = await prisma.product.upsert({
    where: { sku: "EX-PNL-40-1000X1500" },
    update: {
      slug: "40mm-office-panel-1000x1500",
      titleEn: "40 mm Thick Office Panel (Frosted Glass / Fabric / Metal)",
      category: "Office Partitions",
      descriptionEn: "Frosted Glass / Fabric / Metal Panel",
      dimensionsText: "Size : 1000 W x 1500 H mm",
      materials: ["Frosted Glass", "Fabric", "Metal"],
      colors: ["White", "Light Blue"],
      unit: "nos.",
      unitPriceCents: 110000,
      status: "ACTIVE",
    },
    create: {
      sku: "EX-PNL-40-1000X1500",
      slug: "40mm-office-panel-1000x1500",
      titleEn: "40 mm Thick Office Panel (Frosted Glass / Fabric / Metal)",
      category: "Office Partitions",
      descriptionEn: "Frosted Glass / Fabric / Metal Panel",
      dimensionsText: "Size : 1000 W x 1500 H mm",
      materials: ["Frosted Glass", "Fabric", "Metal"],
      colors: ["White", "Light Blue"],
      unit: "nos.",
      unitPriceCents: 110000,
      status: "ACTIVE",
    },
  });

  // 3. Idempotently upsert DocumentSequence for SQ 2026 initialized to 18611
  await prisma.documentSequence.upsert({
    where: {
      docType_year: {
        docType: "QUOTATION",
        year: 2026,
      },
    },
    update: {
      lastValue: 18611,
    },
    create: {
      docType: "QUOTATION",
      year: 2026,
      lastValue: 18611,
    },
  });

  // 4. Deterministically calculate and upsert the sample QUOTATION (SQ 2026-018611)
  const rawItems: DocumentItemInput[] = [
    {
      itemType: "NOTE",
      sortOrder: 0,
      description: "40 mm Thick Office Panel",
    },
    {
      itemType: "PRODUCT",
      sortOrder: 1,
      productId: tallPanel.id,
      description: "Clear Glass / Frosted Glass / Fabric / Metal Panel",
      dimensionsText: "Size : 1000 W x 1800 H mm",
      quantity: 1,
      unit: "no.",
      unitPriceCents: 140000,
    },
    {
      itemType: "PRODUCT",
      sortOrder: 2,
      productId: midPanel.id,
      description: "Frosted Glass / Fabric / Metal Panel",
      dimensionsText: "Size : 1000 W x 1500 H mm",
      quantity: 5,
      unit: "nos.",
      unitPriceCents: 110000,
    },
    {
      itemType: "NOTE",
      sortOrder: 3,
      description:
        "Frame & Metal Panel Color : White\nFabric Color : Light Blue ( To be confirmed )",
    },
    {
      itemType: "SERVICE",
      sortOrder: 4,
      description: "Supply Labour and Wall Mount Fixer to Fixed the Panel on the Wall",
      quantity: 1,
      unit: "Job.",
      unitPriceCents: 30000,
    },
  ];

  const totals = calculateDocumentTotals(rawItems, 0);
  const sampleDocNumber = formatDocumentNumber("QUOTATION", 2026, 18611);
  const companySnapshot = {
    code: companyProfile.code,
    nameEn: companyProfile.nameEn,
    nameLegalEn: companyProfile.nameLegalEn,
    nameZh: companyProfile.nameZh,
    chopTextEn: companyProfile.chopTextEn,
    phone: companyProfile.phone,
    addressEn: companyProfile.addressEn,
    currency: companyProfile.currency,
    currencyNote: companyProfile.currencyNote,
    defaultValidityTerms: companyProfile.defaultValidityTerms,
    defaultDeliveryTerms: companyProfile.defaultDeliveryTerms,
    defaultPaymentTerms: companyProfile.defaultPaymentTerms,
    authorizedSignLabel: companyProfile.authorizedSignLabel,
    customerAcceptLabel: companyProfile.customerAcceptLabel,
    customerSignLabel: companyProfile.customerSignLabel,
  };

  await prisma.$transaction(async (tx) => {
    const doc = await tx.document.upsert({
      where: { docNumber: sampleDocNumber },
      update: {
        docType: "QUOTATION",
        status: "SENT",
        issueDate: new Date("2026-11-26T00:00:00.000Z"),
        salesRepName: "Sam Yu",
        customerName: "Sample University Client (Hung Hom Campus)",
        customerAddress: "Room PQ 806, Sample University Campus, Hung Hom, Kowloon.",
        siteAddress: "PQ 719",
        customerAttn: "Ms. Sample Contact",
        customerTel: "2766 0000",
        companySnapshotJson: companySnapshot,
        subtotalCents: totals.subtotalCents,
        discountCents: totals.discountCents,
        totalCents: totals.totalCents,
        validityTerms: companyProfile.defaultValidityTerms,
        deliveryTerms: companyProfile.defaultDeliveryTerms,
        paymentTerms: companyProfile.defaultPaymentTerms,
      },
      create: {
        docNumber: sampleDocNumber,
        docType: "QUOTATION",
        status: "SENT",
        issueDate: new Date("2026-11-26T00:00:00.000Z"),
        salesRepName: "Sam Yu",
        customerName: "Sample University Client (Hung Hom Campus)",
        customerAddress: "Room PQ 806, Sample University Campus, Hung Hom, Kowloon.",
        siteAddress: "PQ 719",
        customerAttn: "Ms. Sample Contact",
        customerTel: "2766 0000",
        companySnapshotJson: companySnapshot,
        subtotalCents: totals.subtotalCents,
        discountCents: totals.discountCents,
        totalCents: totals.totalCents,
        validityTerms: companyProfile.defaultValidityTerms,
        deliveryTerms: companyProfile.defaultDeliveryTerms,
        paymentTerms: companyProfile.defaultPaymentTerms,
      },
    });

    await tx.documentItem.deleteMany({
      where: { documentId: doc.id },
    });

    await tx.documentItem.createMany({
      data: totals.items.map((item) => ({
        documentId: doc.id,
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
  });

  const [profileCount, productCount, sequenceCount, documentCount, itemCount] = await Promise.all([
    prisma.companyProfile.count(),
    prisma.product.count(),
    prisma.documentSequence.count(),
    prisma.document.count(),
    prisma.documentItem.count(),
  ]);

  console.log(
    JSON.stringify(
      {
        seededDocNumber: sampleDocNumber,
        computedTotal: formatHkdFromCents(totals.totalCents),
        counts: {
          companyProfiles: profileCount,
          products: productCount,
          documentSequences: sequenceCount,
          documents: documentCount,
          documentItems: itemCount,
        },
      },
      null,
      2,
    ),
  );
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
