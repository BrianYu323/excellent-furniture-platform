import { DEFAULT_COMPANY_PROFILE, formatHkdFromCents } from "@repo/shared";
import type { CaseDto, ProductDto } from "./api";

export const COMPANY_FAX = "2545 5575";

export interface FaqItem {
  questionZh: string;
  questionEn: string;
  answerZh: string;
  answerEn: string;
}

export const HOME_FAQS: FaqItem[] = [
  {
    questionZh: "辦公家俬訂單的送貨及安裝期如何安排？",
    questionEn: "How are delivery and installation lead times scheduled in Hong Kong?",
    answerZh:
      "交貨及安裝期會視乎產品現貨情況、訂購數量及訂造尺寸要求而定，並於正式報價單（SQ）上清楚列明。服務範圍涵蓋港九新界商業寫字樓。",
    answerEn:
      "Delivery and installation lead times depend on stock availability, order quantity, and custom sizing requirements, and are clearly stated on your official SQ quotation. We deliver and install across Kowloon, Hong Kong Island, and the New Territories.",
  },
  {
    questionZh: "是否提供免費上門度尺及寫字樓平面配置建議？",
    questionEn: "Do you provide free on-site measurement and office layout planning?",
    answerZh: "提供。只要在網上查詢表格填寫寫字樓或工地地址（Site Address），我們的香港工程團隊會安排上門度尺、評估走線及規劃工作檯或屏風配置。",
    answerEn: "Yes. Share your Hong Kong office or site address in our inquiry form and our team will schedule an on-site measurement, cable routing check, and workstation layout plan.",
  },
  {
    questionZh: "報價單（SQ）、發票及付款條款如何安排？",
    questionEn: "How do your official HKD quotations, invoices, and payment terms work?",
    answerZh: `所有價格均以港幣（HKD）結算，並發出列明型號、尺寸及單價的正式報價單（SQ），報價有效期 30 天，標準付款條款為「${DEFAULT_COMPANY_PROFILE.defaultPaymentTerms}」。`,
    answerEn: `All pricing is issued in HKD with itemized official SQ quotations valid for 30 days, converting cleanly to INV invoices and REC receipts. Standard payment terms: ${DEFAULT_COMPANY_PROFILE.defaultPaymentTerms}`,
  },
  {
    questionZh: "40mm 寫字樓屏風及工作檯是否可按場地訂造尺寸與顏色？",
    questionEn: "Can 40mm office partitions and workstations be customized to site dimensions?",
    answerZh: "可以。我們的 40mm 鋁合金屏風可配搭清玻璃、磨砂玻璃、吸音布面及烤漆鋼板，並按現場尺寸及顏色要求訂造。",
    answerEn: "Yes. Our 40mm modular partition panels support clear glass, frosted glass, acoustic fabric, and powder-coated metal sections with custom widths, heights, and frame/fabric colors.",
  },
  {
    questionZh: "陳列室及辦事處位於哪裡？如何直接聯絡？",
    questionEn: "Where is Excellent Office Furniture located and how can we reach your team?",
    answerZh: `我們位於九龍觀塘偉業街 221 號美德工業大廈 2 樓 F 座 229 室，歡迎致電 ${DEFAULT_COMPANY_PROFILE.phone} 預約參觀或索取物料色板。`,
    answerEn: `Our showroom and office are at ${DEFAULT_COMPANY_PROFILE.addressEn}. Call us directly at +852 ${DEFAULT_COMPANY_PROFILE.phone} to book a visit or request material swatches.`,
  },
];

export function getSiteUrl(): string {
  const raw =
    import.meta.env.PUBLIC_SITE_URL ||
    (typeof process !== "undefined"
      ? process.env?.PUBLIC_SITE_URL || process.env?.NEXT_PUBLIC_SITE_URL
      : undefined) ||
    "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}

export function toAbsoluteUrl(path: string): string {
  const base = getSiteUrl();
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalized}`;
}

/**
 * Pure integer cents -> decimal HKD string ("1400.00") without floating-point arithmetic.
 */
export function centsToDecimalString(cents: number): string {
  if (!Number.isSafeInteger(cents)) {
    return "0.00";
  }
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  const dollars = Math.trunc(abs / 100);
  const remainder = abs % 100;
  return `${sign}${dollars}.${String(remainder).padStart(2, "0")}`;
}

export function buildOrganizationJsonLd() {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": ["FurnitureStore", "LocalBusiness"],
    "@id": `${siteUrl}/#organization`,
    name: DEFAULT_COMPANY_PROFILE.nameLegalEn,
    alternateName: [
      DEFAULT_COMPANY_PROFILE.nameEn,
      "卓越辦公家俬有限公司",
      DEFAULT_COMPANY_PROFILE.nameZh,
    ],
    url: siteUrl,
    logo: toAbsoluteUrl("/images/logo.jpg"),
    image: toAbsoluteUrl("/images/logo.jpg"),
    telephone: `+852-${DEFAULT_COMPANY_PROFILE.phone.replace(/\s+/g, "-")}`,
    faxNumber: `+852-${COMPANY_FAX.replace(/\s+/g, "-")}`,
    priceRange: "HKD",
    currenciesAccepted: "HKD",
    areaServed: {
      "@type": "City",
      name: "Hong Kong",
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: "Room 229, Unit F, 2/F Mai Tak Ind. Bldg., 221 Wai Yip Street",
      addressLocality: "Kwun Tong",
      addressRegion: "Kowloon",
      addressCountry: "HK",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "09:00",
        closes: "18:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Saturday"],
        opens: "09:00",
        closes: "13:00",
      },
    ],
    knowsAbout: [
      "Commercial Office Furniture Hong Kong",
      "40mm Acoustic Office Partitions",
      "Modular Office Workstations",
      "Ergonomic Mesh Task Chairs",
      "Steel Filing Cabinets",
      "Turnkey Office Fit-Out Kwun Tong",
    ],
  };
}

export function buildWebSiteJsonLd() {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: `${DEFAULT_COMPANY_PROFILE.nameLegalEn} | 卓越辦公家俬有限公司`,
    url: siteUrl,
    inLanguage: ["zh-HK", "en-HK"],
    publisher: {
      "@id": `${siteUrl}/#organization`,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteUrl}/products?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildBreadcrumbJsonLd(
  items: ReadonlyArray<{ name: string; path: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: toAbsoluteUrl(item.path),
    })),
  };
}

export function buildFaqJsonLd(faqs: readonly FaqItem[] = HOME_FAQS) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: `${faq.questionZh} / ${faq.questionEn}`,
      acceptedAnswer: {
        "@type": "Answer",
        text: `${faq.answerZh} ${faq.answerEn}`,
      },
    })),
  };
}

export function buildProductJsonLd(product: ProductDto) {
  const siteUrl = getSiteUrl();
  const productUrl = toAbsoluteUrl(`/products/${encodeURIComponent(product.slug)}`);
  const additionalProperty: Array<Record<string, string>> = [];

  if (product.lengthMm) {
    additionalProperty.push({
      "@type": "PropertyValue",
      name: "Length (mm)",
      value: String(product.lengthMm),
    });
  }
  if (product.widthMm) {
    additionalProperty.push({
      "@type": "PropertyValue",
      name: "Width (mm)",
      value: String(product.widthMm),
    });
  }
  if (product.heightMm) {
    additionalProperty.push({
      "@type": "PropertyValue",
      name: "Height (mm)",
      value: String(product.heightMm),
    });
  }
  if (product.dimensionsText) {
    additionalProperty.push({
      "@type": "PropertyValue",
      name: "Dimensions",
      value: product.dimensionsText,
    });
  }
  additionalProperty.push({
    "@type": "PropertyValue",
    name: "Pricing Unit",
    value: product.unit,
  });

  const description =
    [product.descriptionEn, product.descriptionZh, product.titleZh]
      .filter((part): part is string => Boolean(part?.trim()))
      .join(" | ") || product.titleEn;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${productUrl}#product`,
    name: product.titleEn,
    ...(product.titleZh ? { alternateName: product.titleZh } : {}),
    sku: product.sku,
    category: product.category,
    description,
    ...(product.imageUrls.length > 0 ? { image: product.imageUrls } : {}),
    brand: {
      "@type": "Brand",
      name: DEFAULT_COMPANY_PROFILE.nameLegalEn,
    },
    ...(product.materials.length > 0 ? { material: product.materials.join(", ") } : {}),
    ...(product.colors.length > 0 ? { color: product.colors.join(", ") } : {}),
    additionalProperty,
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "HKD",
      price: centsToDecimalString(product.unitPriceCents),
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      areaServed: "Hong Kong",
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        priceCurrency: "HKD",
        price: centsToDecimalString(product.unitPriceCents),
        unitText: product.unit,
      },
      seller: {
        "@id": `${siteUrl}/#organization`,
      },
    },
    isRelatedTo: {
      "@type": "Thing",
      name: `${product.category} (${formatHkdFromCents(product.unitPriceCents)} / ${product.unit})`,
    },
  };
}

export function buildCaseStudyJsonLd(caseItem: CaseDto) {
  const siteUrl = getSiteUrl();
  const caseUrl = toAbsoluteUrl(`/cases/${encodeURIComponent(caseItem.slug)}`);

  const summaryDesc =
    [caseItem.summaryEn, caseItem.summaryZh, caseItem.titleZh]
      .filter((part): part is string => Boolean(part?.trim()))
      .join(" ") || caseItem.titleEn;

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${caseUrl}#article`,
    headline: caseItem.titleEn,
    ...(caseItem.titleZh ? { alternativeHeadline: caseItem.titleZh } : {}),
    description: summaryDesc,
    url: caseUrl,
    datePublished: caseItem.createdAt,
    dateModified: caseItem.updatedAt,
    ...(caseItem.imageUrls.length > 0 ? { image: caseItem.imageUrls } : {}),
    ...(caseItem.location
      ? {
          contentLocation: {
            "@type": "Place",
            name: caseItem.location,
          },
        }
      : {}),
    ...(caseItem.tags.length > 0 ? { keywords: caseItem.tags.join(", ") } : {}),
    author: {
      "@id": `${siteUrl}/#organization`,
    },
    publisher: {
      "@id": `${siteUrl}/#organization`,
    },
    mentions: caseItem.products.map((product) => ({
      "@type": "Product",
      name: product.titleEn,
      url: toAbsoluteUrl(`/products/${encodeURIComponent(product.slug)}`),
    })),
  };
}
