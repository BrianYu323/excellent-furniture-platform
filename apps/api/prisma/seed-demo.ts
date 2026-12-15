import "dotenv/config";
import { PrismaClient, type ProductStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
import {
  DEFAULT_COMPANY_PROFILE,
  calculateDocumentTotals,
  formatDocumentNumber,
  formatHkdFromCents,
  type DocumentItemInput,
} from "@repo/shared";

const prisma = new PrismaClient();

interface DemoProductSpec {
  sku: string;
  slug: string;
  titleEn: string;
  titleZh: string;
  category: string;
  descriptionEn: string;
  descriptionZh: string;
  dimensionsText: string;
  materials: string[];
  colors: string[];
  unit: string;
  unitPriceCents: number;
  status: ProductStatus;
}

const DEMO_PRODUCTS: DemoProductSpec[] = [
  {
    sku: "EX-PNL-40-1000X1800",
    slug: "40mm-office-panel-1000x1800",
    titleEn: "40 mm Thick Office Panel (Clear Glass / Frosted Glass / Fabric / Metal)",
    titleZh: "40mm 鋁合金組合寫字樓屏風（清玻璃 / 磨砂玻璃 / 布面 / 鋼板）",
    category: "Office Partitions",
    descriptionEn:
      "Modular 40 mm acoustic aluminium-framed partition panel combining clear glass, frosted glass, fabric, and powder-coated metal sections.",
    descriptionZh:
      "40mm 鋁合金框架組合屏風，結合清玻璃、磨砂玻璃、吸音布面及烤漆鋼板設計，適合香港寫字樓間隔及工作位配置。",
    dimensionsText: "Size : 1000 W x 1800 H mm",
    materials: ["Clear Glass", "Frosted Glass", "Fabric", "Metal"],
    colors: ["White", "Light Blue"],
    unit: "no.",
    unitPriceCents: 140000,
    status: "ACTIVE",
  },
  {
    sku: "EX-PNL-40-1000X1500",
    slug: "40mm-office-panel-1000x1500",
    titleEn: "40 mm Thick Office Panel (Frosted Glass / Fabric / Metal)",
    titleZh: "40mm 寫字樓屏風（磨砂玻璃 / 布面 / 鋼板）",
    category: "Office Partitions",
    descriptionEn:
      "1500 mm height modular partition panel ideal for semi-private open-plan workstations with concealed cable raceway.",
    descriptionZh:
      "1500mm 高半開放式組合屏風，內置隱藏走線槽，兼具採光與私隱度。",
    dimensionsText: "Size : 1000 W x 1500 H mm",
    materials: ["Frosted Glass", "Fabric", "Metal"],
    colors: ["White", "Light Blue"],
    unit: "nos.",
    unitPriceCents: 110000,
    status: "ACTIVE",
  },
  {
    sku: "EX-WKS-1500-2P",
    slug: "modular-2-person-benching-workstation-1500",
    titleEn: "2-Person Modular Benching Workstation with Cable Raceway",
    titleZh: "雙人模組化長條辦公工作檯組（附走線槽及桌面屏風）",
    category: "Workstations",
    descriptionEn:
      "Back-to-back 2-person workstation cluster featuring 25 mm E1 melamine desktop, heavy-duty steel legs, flip-top cable tray, and acoustic desk screen.",
    descriptionZh:
      "對向雙人工作檯組，採用 25mm E1 級防火板檯面、加固粉體烤漆鋼腳、揭蓋式走線盒及桌面吸音屏風。",
    dimensionsText: "Size : 1500 W x 1400 D x 750 H mm (2 seats)",
    materials: ["E1 Melamine", "Powder-Coated Steel", "Acoustic Fabric"],
    colors: ["Natural Oak / Matte Black", "Pure White / Matte Black"],
    unit: "set",
    unitPriceCents: 460000,
    status: "ACTIVE",
  },
  {
    sku: "EX-WKS-EXEC-1800",
    slug: "executive-l-shape-desk-1800",
    titleEn: "Executive L-Shape Manager Desk with Side Return Cabinet",
    titleZh: "行政主管 L 型寫字檯（連側邊儲物櫃）",
    category: "Workstations",
    descriptionEn:
      "Spacious executive L-shaped workstation with integrated lockable return pedestal, soft-close drawers, and brushed aluminium wire grommets.",
    descriptionZh:
      "寬敞行政人員 L 型辦公檯，配備可鎖側邊抽屜櫃、油壓緩衝路軌及鋁合金出線孔。",
    dimensionsText: "Size : 1800 W x 1600 D x 750 H mm",
    materials: ["Wood Veneer Melamine", "Steel Frame"],
    colors: ["American Walnut / Black", "Smoked Oak / Charcoal"],
    unit: "set",
    unitPriceCents: 580000,
    status: "ACTIVE",
  },
  {
    sku: "EX-CHR-MESH-PRO",
    slug: "ergonomic-mesh-task-chair-pro",
    titleEn: "Ergonomic Breathable Mesh Task Chair (Adjustable Lumbar & Armrests)",
    titleZh: "人體工學透氣網背辦公椅（可調腰托及扶手）",
    category: "Ergonomic Seating",
    descriptionEn:
      "Commercial-grade breathable Korean mesh task chair with synchronized tilt lock, 3D adjustable armrests, high-density molded seat foam, and Class-4 gas lift.",
    descriptionZh:
      "商用級高透氣韓國網布辦公椅，配同步傾仰鎖定機構、3D 可調扶手、高密度定型海綿座墊及四級防爆氣壓棒。",
    dimensionsText: "Size : 640 W x 620 D x 980–1080 H mm",
    materials: ["Breathable Mesh", "Molded Foam", "Nylon & Aluminium Base"],
    colors: ["Charcoal Black", "Slate Grey"],
    unit: "no.",
    unitPriceCents: 128000,
    status: "ACTIVE",
  },
  {
    sku: "EX-CHR-CONF-BLK",
    slug: "conference-mid-back-leather-chair",
    titleEn: "Mid-Back PU Leather Conference & Visitor Chair",
    titleZh: "中背仿皮會議及會客椅",
    category: "Ergonomic Seating",
    descriptionEn:
      "Sleek mid-back meeting chair upholstered in easy-clean commercial PU leather on a chrome cantilever or 5-star swivel base.",
    descriptionZh:
      "簡約商務會議椅，選用耐磨易潔商用 PU 皮革配電鍍鋼架或五星轉輪腳座。",
    dimensionsText: "Size : 580 W x 600 D x 900 H mm",
    materials: ["Commercial PU Leather", "Chrome Steel"],
    colors: ["Jet Black", "Espresso"],
    unit: "no.",
    unitPriceCents: 98000,
    status: "ACTIVE",
  },
  {
    sku: "EX-STG-PED-3DR",
    slug: "steel-3-drawer-mobile-pedestal",
    titleEn: "3-Drawer Lockable Steel Mobile Pedestal",
    titleZh: "三桶可鎖鋼製活動矮櫃（配中央鎖及防傾輪）",
    category: "Filing & Storage",
    descriptionEn:
      "Cold-rolled steel under-desk 3-drawer mobile cabinet with central locking system, stationery tray, A4/F4 suspension file drawer, and 5th anti-tilt caster.",
    descriptionZh:
      "冷軋鋼板製造之三桶活動文件櫃，備中央安全鎖、文具盤、F4 吊夾抽屜及防傾倒第五滾輪。",
    dimensionsText: "Size : 400 W x 520 D x 600 H mm",
    materials: ["Cold-Rolled Steel", "Powder Coating"],
    colors: ["Matte Black", "Off-White", "Light Grey"],
    unit: "no.",
    unitPriceCents: 68000,
    status: "ACTIVE",
  },
  {
    sku: "EX-CNF-TBL-3200",
    slug: "boardroom-conference-table-3200",
    titleEn: "10-Person Boardroom Conference Table with Dual Power Boxes",
    titleZh: "十人大型董事會議檯（內置雙電源及網絡出線盒）",
    category: "Conference & Meeting",
    descriptionEn:
      "Architectural 3.2-meter boardroom table accommodating 10–12 seats, complete with dual recessed power/HDMI/LAN flip boxes and hollow cable pedestals.",
    descriptionZh:
      "3.2 米長十至十二人大型會議檯，配備兩組隱藏式電源/HDMI/網絡翻蓋插座及中空走線檯腳。",
    dimensionsText: "Size : 3200 W x 1200 D x 750 H mm",
    materials: ["High-Pressure Laminate", "Powder-Coated Steel"],
    colors: ["Walnut / Matte Black", "White Oak / Black"],
    unit: "set",
    unitPriceCents: 890000,
    status: "ACTIVE",
  },
  {
    sku: "EX-RCP-CNT-2400",
    slug: "custom-laminate-reception-counter-2400",
    titleEn: "Custom Laminated Office Reception Counter (LED Under-Glow)",
    titleZh: "訂造寫字樓接待處服務台（配暖白燈帶）",
    category: "Reception & Lounge",
    descriptionEn:
      "Bespoke 2.4 m commercial reception desk with stone-look top counter, concealed LED toe-kick lighting, and dual lockable storage pedestals.",
    descriptionZh:
      "2.4 米訂造商業接待處服務台，配仿石面接待台面、隱藏 LED 燈帶及雙邊儲物櫃。",
    dimensionsText: "Size : 2400 W x 750 D x 1050 H mm",
    materials: ["Fire-Rated Laminate", "Solid Surface Top", "LED Strip"],
    colors: ["Matte Black / Warm Walnut"],
    unit: "set",
    unitPriceCents: 1250000,
    status: "DRAFT",
  },
];

async function upsertCaseWithProducts(params: {
  slug: string;
  titleEn: string;
  titleZh: string;
  clientName: string;
  location: string;
  summaryEn: string;
  summaryZh: string;
  completedAt: Date;
  isPublished: boolean;
  productIds: string[];
}): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const cs = await tx.caseStudy.upsert({
      where: { slug: params.slug },
      update: {
        titleEn: params.titleEn,
        titleZh: params.titleZh,
        clientName: params.clientName,
        location: params.location,
        summaryEn: params.summaryEn,
        summaryZh: params.summaryZh,
        completedAt: params.completedAt,
        isPublished: params.isPublished,
      },
      create: {
        slug: params.slug,
        titleEn: params.titleEn,
        titleZh: params.titleZh,
        clientName: params.clientName,
        location: params.location,
        summaryEn: params.summaryEn,
        summaryZh: params.summaryZh,
        completedAt: params.completedAt,
        isPublished: params.isPublished,
      },
    });

    await tx.caseStudyProduct.deleteMany({
      where: { caseStudyId: cs.id },
    });

    if (params.productIds.length > 0) {
      await tx.caseStudyProduct.createMany({
        data: params.productIds.map((productId, index) => ({
          caseStudyId: cs.id,
          productId,
          sortOrder: index,
        })),
      });
    }
  });
}

async function main(): Promise<void> {
  // 1. CompanyProfile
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

  // 2. Demo Users (Admin & Sales Staff)
  const adminPasswordHash = await bcrypt.hash("Admin1234!", 12);
  const salesPasswordHash = await bcrypt.hash("Sales1234!", 12);

  await prisma.user.upsert({
    where: { email: "admin@excellent.hk" },
    update: {
      name: "Demo Admin",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
      isActive: true,
    },
    create: {
      email: "admin@excellent.hk",
      name: "Demo Admin",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
      isActive: true,
    },
  });

  const salesUser = await prisma.user.upsert({
    where: { email: "sales@excellent.hk" },
    update: {
      name: "Sam Yu",
      passwordHash: salesPasswordHash,
      role: "STAFF",
      isActive: true,
    },
    create: {
      email: "sales@excellent.hk",
      name: "Sam Yu",
      passwordHash: salesPasswordHash,
      role: "STAFF",
      isActive: true,
    },
  });

  // 3. Demo Products across 5 active categories + 1 draft
  const productBySku = new Map<string, string>();
  for (const item of DEMO_PRODUCTS) {
    const product = await prisma.product.upsert({
      where: { sku: item.sku },
      update: {
        slug: item.slug,
        titleEn: item.titleEn,
        titleZh: item.titleZh,
        category: item.category,
        descriptionEn: item.descriptionEn,
        descriptionZh: item.descriptionZh,
        dimensionsText: item.dimensionsText,
        materials: item.materials,
        colors: item.colors,
        unit: item.unit,
        unitPriceCents: item.unitPriceCents,
        status: item.status,
      },
      create: {
        sku: item.sku,
        slug: item.slug,
        titleEn: item.titleEn,
        titleZh: item.titleZh,
        category: item.category,
        descriptionEn: item.descriptionEn,
        descriptionZh: item.descriptionZh,
        dimensionsText: item.dimensionsText,
        materials: item.materials,
        colors: item.colors,
        unit: item.unit,
        unitPriceCents: item.unitPriceCents,
        status: item.status,
      },
    });
    productBySku.set(item.sku, product.id);
  }

  const getProductId = (sku: string): string => {
    const id = productBySku.get(sku);
    if (!id) {
      throw new Error(`Missing seeded product SKU: ${sku}`);
    }
    return id;
  };

  // 4. Published Demo Case Studies
  await upsertCaseWithProducts({
    slug: "hung-hom-university-academic-office-partitions",
    titleEn: "Academic Department Partition Retrofit — Hung Hom Campus",
    titleZh: "紅磡大學學術部門 40mm 屏風間牆翻新工程",
    clientName: "Sample University Client (Hung Hom Campus)",
    location: "Hung Hom, Kowloon",
    summaryEn:
      "Supplied and wall-mounted 40 mm modular clear/frosted glass and light-blue fabric office partitions for Room PQ 719, optimizing acoustic separation while maintaining natural corridor daylight.",
    summaryZh:
      "為紅磡校區辦公室提供及安裝 40mm 鋁合金清玻璃與磨砂玻璃組合屏風，配合淺藍色吸音布面及牆身固定工程，兼顧私隱與採光。",
    completedAt: new Date("2026-11-15T00:00:00.000Z"),
    isPublished: true,
    productIds: [
      getProductId("EX-PNL-40-1000X1800"),
      getProductId("EX-PNL-40-1000X1500"),
    ],
  });

  await upsertCaseWithProducts({
    slug: "kwun-tong-fintech-hq-workstations",
    titleEn: "24-Seat Open-Plan Workstation Fit-Out — Kwun Tong",
    titleZh: "觀塘金融科技總部 24 人開放式工作檯組及人體工學椅工程",
    clientName: "Harbourview FinTech Holdings Ltd.",
    location: "Kwun Tong, Kowloon East",
    summaryEn:
      "Turnkey workspace furniture supply for a growing Kowloon East office: twelve 2-person modular benching clusters, 24 breathable mesh task chairs, and lockable steel under-desk pedestals delivered and installed within 21 days.",
    summaryZh:
      "為觀塘東九龍寫字樓提供一站式辦公家俬配置，包括 12 組雙人走線工作檯、24 張人體工學網背辦公椅及可鎖鋼製活動矮櫃，21 日內完成送貨及安裝。",
    completedAt: new Date("2026-10-20T00:00:00.000Z"),
    isPublished: true,
    productIds: [
      getProductId("EX-WKS-1500-2P"),
      getProductId("EX-CHR-MESH-PRO"),
      getProductId("EX-STG-PED-3DR"),
    ],
  });

  await upsertCaseWithProducts({
    slug: "central-law-firm-boardroom-upgrade",
    titleEn: "Partner Suite & Boardroom Upgrade — Central",
    titleZh: "中環律師事務所董事會議室及合夥人辦公室升級工程",
    clientName: "Victoria Chambers & Solicitors",
    location: "Central, Hong Kong Island",
    summaryEn:
      "Equipped the main client conference room and partner offices in Central with a 3.2 m power-integrated boardroom table, black leather meeting chairs, and walnut L-shaped executive desks.",
    summaryZh:
      "為中環甲級商廈會議室及合夥人房間配置 3.2 米雙出線盒會議檯、黑色仿皮會議椅及胡桃木紋行政 L 型辦公檯。",
    completedAt: new Date("2026-09-10T00:00:00.000Z"),
    isPublished: true,
    productIds: [
      getProductId("EX-CNF-TBL-3200"),
      getProductId("EX-CHR-CONF-BLK"),
      getProductId("EX-WKS-EXEC-1800"),
    ],
  });

  // 5. Document Sequences & Sample Documents (SQ 2026-018611, SQ 2026-018612 -> INV 2026-000001)
  await prisma.documentSequence.upsert({
    where: { docType_year: { docType: "QUOTATION", year: 2026 } },
    update: { lastValue: 18612 },
    create: { docType: "QUOTATION", year: 2026, lastValue: 18612 },
  });

  await prisma.documentSequence.upsert({
    where: { docType_year: { docType: "INVOICE", year: 2026 } },
    update: { lastValue: 1 },
    create: { docType: "INVOICE", year: 2026, lastValue: 1 },
  });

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

  const sq18611Items: DocumentItemInput[] = [
    {
      itemType: "NOTE",
      sortOrder: 0,
      description: "40 mm Thick Office Panel",
    },
    {
      itemType: "PRODUCT",
      sortOrder: 1,
      productId: getProductId("EX-PNL-40-1000X1800"),
      description: "Clear Glass / Frosted Glass / Fabric / Metal Panel",
      dimensionsText: "Size : 1000 W x 1800 H mm",
      quantity: 1,
      unit: "no.",
      unitPriceCents: 140000,
    },
    {
      itemType: "PRODUCT",
      sortOrder: 2,
      productId: getProductId("EX-PNL-40-1000X1500"),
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
  const sq18611Totals = calculateDocumentTotals(sq18611Items, 0);
  const sq18611Number = formatDocumentNumber("QUOTATION", 2026, 18611);

  const sq18612Items: DocumentItemInput[] = [
    {
      itemType: "NOTE",
      sortOrder: 0,
      description: "Kwun Tong Office — 8-Seat Workstation & Seating Package",
    },
    {
      itemType: "PRODUCT",
      sortOrder: 1,
      productId: getProductId("EX-WKS-1500-2P"),
      description: "2-Person Modular Benching Workstation with Cable Raceway",
      dimensionsText: "Size : 1500 W x 1400 D x 750 H mm",
      quantity: 4,
      unit: "sets",
      unitPriceCents: 460000,
    },
    {
      itemType: "PRODUCT",
      sortOrder: 2,
      productId: getProductId("EX-CHR-MESH-PRO"),
      description: "Ergonomic Breathable Mesh Task Chair (Charcoal Black)",
      dimensionsText: "Size : 640 W x 620 D x 980–1080 H mm",
      quantity: 8,
      unit: "nos.",
      unitPriceCents: 128000,
    },
    {
      itemType: "PRODUCT",
      sortOrder: 3,
      productId: getProductId("EX-STG-PED-3DR"),
      description: "3-Drawer Lockable Steel Mobile Pedestal (Matte Black)",
      dimensionsText: "Size : 400 W x 520 D x 600 H mm",
      quantity: 8,
      unit: "nos.",
      unitPriceCents: 68000,
    },
    {
      itemType: "SERVICE",
      sortOrder: 4,
      description: "Delivery, Unpacking & On-Site Installation at Kwun Tong",
      quantity: 1,
      unit: "Job.",
      unitPriceCents: 180000,
    },
  ];
  const sq18612Totals = calculateDocumentTotals(sq18612Items, 0);
  const sq18612Number = formatDocumentNumber("QUOTATION", 2026, 18612);
  const inv000001Number = formatDocumentNumber("INVOICE", 2026, 1);

  const sq18612Id = await prisma.$transaction(async (tx) => {
    const doc1 = await tx.document.upsert({
      where: { docNumber: sq18611Number },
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
        subtotalCents: sq18611Totals.subtotalCents,
        discountCents: sq18611Totals.discountCents,
        totalCents: sq18611Totals.totalCents,
        validityTerms: companyProfile.defaultValidityTerms,
        deliveryTerms: companyProfile.defaultDeliveryTerms,
        paymentTerms: companyProfile.defaultPaymentTerms,
        createdById: salesUser.id,
      },
      create: {
        docNumber: sq18611Number,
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
        subtotalCents: sq18611Totals.subtotalCents,
        discountCents: sq18611Totals.discountCents,
        totalCents: sq18611Totals.totalCents,
        validityTerms: companyProfile.defaultValidityTerms,
        deliveryTerms: companyProfile.defaultDeliveryTerms,
        paymentTerms: companyProfile.defaultPaymentTerms,
        createdById: salesUser.id,
      },
    });

    await tx.documentItem.deleteMany({ where: { documentId: doc1.id } });
    await tx.documentItem.createMany({
      data: sq18611Totals.items.map((item) => ({
        documentId: doc1.id,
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

    const doc2 = await tx.document.upsert({
      where: { docNumber: sq18612Number },
      update: {
        docType: "QUOTATION",
        status: "CONVERTED",
        issueDate: new Date("2026-12-01T00:00:00.000Z"),
        salesRepName: "Sam Yu",
        customerName: "Harbourview FinTech Holdings Ltd.",
        customerAddress: "Unit 1802, One Harbour Square, 181 Hoi Bun Road, Kwun Tong, Kowloon.",
        siteAddress: "Unit 1802, One Harbour Square, Kwun Tong",
        customerAttn: "Mr. Kelvin Wong",
        customerTel: "2888 1234",
        customerEmail: "kelvin.wong@harbourview-demo.hk",
        companySnapshotJson: companySnapshot,
        subtotalCents: sq18612Totals.subtotalCents,
        discountCents: sq18612Totals.discountCents,
        totalCents: sq18612Totals.totalCents,
        validityTerms: companyProfile.defaultValidityTerms,
        deliveryTerms: companyProfile.defaultDeliveryTerms,
        paymentTerms: companyProfile.defaultPaymentTerms,
        createdById: salesUser.id,
      },
      create: {
        docNumber: sq18612Number,
        docType: "QUOTATION",
        status: "CONVERTED",
        issueDate: new Date("2026-12-01T00:00:00.000Z"),
        salesRepName: "Sam Yu",
        customerName: "Harbourview FinTech Holdings Ltd.",
        customerAddress: "Unit 1802, One Harbour Square, 181 Hoi Bun Road, Kwun Tong, Kowloon.",
        siteAddress: "Unit 1802, One Harbour Square, Kwun Tong",
        customerAttn: "Mr. Kelvin Wong",
        customerTel: "2888 1234",
        customerEmail: "kelvin.wong@harbourview-demo.hk",
        companySnapshotJson: companySnapshot,
        subtotalCents: sq18612Totals.subtotalCents,
        discountCents: sq18612Totals.discountCents,
        totalCents: sq18612Totals.totalCents,
        validityTerms: companyProfile.defaultValidityTerms,
        deliveryTerms: companyProfile.defaultDeliveryTerms,
        paymentTerms: companyProfile.defaultPaymentTerms,
        createdById: salesUser.id,
      },
    });

    await tx.documentItem.deleteMany({ where: { documentId: doc2.id } });
    await tx.documentItem.createMany({
      data: sq18612Totals.items.map((item) => ({
        documentId: doc2.id,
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

    const inv1 = await tx.document.upsert({
      where: { docNumber: inv000001Number },
      update: {
        docType: "INVOICE",
        status: "SENT",
        parentDocId: doc2.id,
        issueDate: new Date("2026-12-05T00:00:00.000Z"),
        salesRepName: "Sam Yu",
        customerName: "Harbourview FinTech Holdings Ltd.",
        customerAddress: "Unit 1802, One Harbour Square, 181 Hoi Bun Road, Kwun Tong, Kowloon.",
        siteAddress: "Unit 1802, One Harbour Square, Kwun Tong",
        customerAttn: "Mr. Kelvin Wong",
        customerTel: "2888 1234",
        customerEmail: "kelvin.wong@harbourview-demo.hk",
        companySnapshotJson: companySnapshot,
        subtotalCents: sq18612Totals.subtotalCents,
        discountCents: sq18612Totals.discountCents,
        totalCents: sq18612Totals.totalCents,
        validityTerms: companyProfile.defaultValidityTerms,
        deliveryTerms: companyProfile.defaultDeliveryTerms,
        paymentTerms: companyProfile.defaultPaymentTerms,
        createdById: salesUser.id,
      },
      create: {
        docNumber: inv000001Number,
        docType: "INVOICE",
        status: "SENT",
        parentDocId: doc2.id,
        issueDate: new Date("2026-12-05T00:00:00.000Z"),
        salesRepName: "Sam Yu",
        customerName: "Harbourview FinTech Holdings Ltd.",
        customerAddress: "Unit 1802, One Harbour Square, 181 Hoi Bun Road, Kwun Tong, Kowloon.",
        siteAddress: "Unit 1802, One Harbour Square, Kwun Tong",
        customerAttn: "Mr. Kelvin Wong",
        customerTel: "2888 1234",
        customerEmail: "kelvin.wong@harbourview-demo.hk",
        companySnapshotJson: companySnapshot,
        subtotalCents: sq18612Totals.subtotalCents,
        discountCents: sq18612Totals.discountCents,
        totalCents: sq18612Totals.totalCents,
        validityTerms: companyProfile.defaultValidityTerms,
        deliveryTerms: companyProfile.defaultDeliveryTerms,
        paymentTerms: companyProfile.defaultPaymentTerms,
        createdById: salesUser.id,
      },
    });

    await tx.documentItem.deleteMany({ where: { documentId: inv1.id } });
    await tx.documentItem.createMany({
      data: sq18612Totals.items.map((item) => ({
        documentId: inv1.id,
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

    return doc2.id;
  });

  // 6. Demo Inquiries
  await prisma.inquiry.upsert({
    where: { id: "demo-inq-001" },
    update: {
      status: "NEW",
      companyName: "Pacific Logistics Asia Ltd.",
      contactName: "Ms. Cherry Lam",
      contactEmail: "cherry.lam@pacificlogistics-demo.hk",
      contactPhone: "2790 8811",
      siteAddress: "Room 1105, Two Harbourfront, Hung Hom",
      message:
        "We are expanding our Hung Hom office and need quotations for 6 sets of 2-person workstations, 12 ergonomic mesh chairs, and 1 boardroom table. Can you arrange site measurement next Tuesday?",
      linkedDocId: null,
    },
    create: {
      id: "demo-inq-001",
      status: "NEW",
      companyName: "Pacific Logistics Asia Ltd.",
      contactName: "Ms. Cherry Lam",
      contactEmail: "cherry.lam@pacificlogistics-demo.hk",
      contactPhone: "2790 8811",
      siteAddress: "Room 1105, Two Harbourfront, Hung Hom",
      message:
        "We are expanding our Hung Hom office and need quotations for 6 sets of 2-person workstations, 12 ergonomic mesh chairs, and 1 boardroom table. Can you arrange site measurement next Tuesday?",
    },
  });

  await prisma.inquiry.upsert({
    where: { id: "demo-inq-002" },
    update: {
      status: "REVIEWED",
      companyName: "St. Jude Secondary School",
      contactName: "Mr. Ho",
      contactPhone: "2345 6789",
      siteAddress: "Staff Room 3/F, Kowloon Bay",
      message:
        "查詢 40mm 屏風翻新報價，大約需要 18 件 1000x1500mm 屏風及老師辦公椅，請致電聯絡安排上門度尺。",
      linkedDocId: null,
    },
    create: {
      id: "demo-inq-002",
      status: "REVIEWED",
      companyName: "St. Jude Secondary School",
      contactName: "Mr. Ho",
      contactPhone: "2345 6789",
      siteAddress: "Staff Room 3/F, Kowloon Bay",
      message:
        "查詢 40mm 屏風翻新報價，大約需要 18 件 1000x1500mm 屏風及老師辦公椅，請致電聯絡安排上門度尺。",
    },
  });

  await prisma.inquiry.upsert({
    where: { id: "demo-inq-003" },
    update: {
      status: "QUOTED",
      companyName: "Harbourview FinTech Holdings Ltd.",
      contactName: "Mr. Kelvin Wong",
      contactEmail: "kelvin.wong@harbourview-demo.hk",
      contactPhone: "2888 1234",
      siteAddress: "Unit 1802, One Harbour Square, Kwun Tong",
      message:
        "Request formal quotation for 8-seat workstation cluster, ergonomic mesh chairs, and steel mobile pedestals.",
      linkedDocId: sq18612Id,
    },
    create: {
      id: "demo-inq-003",
      status: "QUOTED",
      companyName: "Harbourview FinTech Holdings Ltd.",
      contactName: "Mr. Kelvin Wong",
      contactEmail: "kelvin.wong@harbourview-demo.hk",
      contactPhone: "2888 1234",
      siteAddress: "Unit 1802, One Harbour Square, Kwun Tong",
      message:
        "Request formal quotation for 8-seat workstation cluster, ergonomic mesh chairs, and steel mobile pedestals.",
      linkedDocId: sq18612Id,
    },
  });

  const [users, products, caseStudies, documents, inquiries] = await Promise.all([
    prisma.user.count(),
    prisma.product.count(),
    prisma.caseStudy.count(),
    prisma.document.count(),
    prisma.inquiry.count(),
  ]);

  console.log(
    JSON.stringify(
      {
        demoCredentials: [
          { email: "admin@excellent.hk", password: "Admin1234!", role: "ADMIN" },
          { email: "sales@excellent.hk", password: "Sales1234!", role: "STAFF" },
        ],
        sampleDocuments: [
          { docNumber: sq18611Number, total: formatHkdFromCents(sq18611Totals.totalCents) },
          { docNumber: sq18612Number, total: formatHkdFromCents(sq18612Totals.totalCents) },
          { docNumber: inv000001Number, total: formatHkdFromCents(sq18612Totals.totalCents) },
        ],
        counts: { users, products, caseStudies, documents, inquiries },
      },
      null,
      2,
    ),
  );
}

main()
  .catch((error) => {
    console.error("Demo seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
