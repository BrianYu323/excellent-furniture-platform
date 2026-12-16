import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Phone } from "lucide-react";
import { DEFAULT_COMPANY_PROFILE, formatHkdFromCents } from "@repo/shared";
import { getProduct } from "@/lib/api";
import { t } from "@/lib/i18n";
import { getServerLocale } from "@/lib/i18n-server";
import { buildBreadcrumbJsonLd, buildProductJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { ProductGallery } from "@/components/public/ProductGallery";
import { CategoryIcon } from "@/components/public/CategoryIcon";

export const dynamic = "force-dynamic";

interface ProductDetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: ProductDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) {
    return {
      title: "Product Not Found",
    };
  }
  const title = product.titleZh
    ? `${product.titleEn} (${product.titleZh})`
    : product.titleEn;
  const priceText = `${formatHkdFromCents(product.unitPriceCents)} / ${product.unit}`;
  const dimsText = product.dimensionsText ? ` | ${product.dimensionsText}` : "";
  const descParts = [product.descriptionEn, product.descriptionZh].filter(
    (part): part is string => Boolean(part?.trim()),
  );
  const baseDesc = descParts[0] ?? product.titleEn;
  const description = `${baseDesc} | SKU: ${product.sku}${dimsText} | ${priceText} (${DEFAULT_COMPANY_PROFILE.currencyNote}).`;
  const canonicalPath = `/products/${encodeURIComponent(product.slug || product.id)}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title,
      description,
      url: canonicalPath,
      ...(product.imageUrls[0] ? { images: [product.imageUrls[0]] } : {}),
    },
  };
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const [{ id }, locale] = await Promise.all([params, getServerLocale()]);
  const product = await getProduct(id);

  if (!product) {
    notFound();
  }

  const primaryTitle =
    locale === "zh" ? product.titleZh || product.titleEn : product.titleEn;
  const secondaryTitle =
    locale === "zh"
      ? product.titleZh
        ? product.titleEn
        : null
      : product.titleZh;
  const quoteHref = `/contact?product=${encodeURIComponent(product.titleEn)}&sku=${encodeURIComponent(product.sku)}`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <JsonLd data={buildProductJsonLd(product)} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Products", path: "/products" },
          {
            name: product.category,
            path: `/products?category=${encodeURIComponent(product.category)}`,
          },
          {
            name: product.titleEn,
            path: `/products/${encodeURIComponent(product.slug || product.id)}`,
          },
        ])}
      />
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-neutral-400">
        <Link href="/" className="hover:text-orange-400">
          {t(locale, "首頁", "Home")}
        </Link>
        <span>/</span>
        <Link href="/products" className="hover:text-orange-400">
          {t(locale, "產品目錄", "Products")}
        </Link>
        <span>/</span>
        <Link
          href={`/products?category=${encodeURIComponent(product.category)}`}
          className="hover:text-orange-400"
        >
          {product.category}
        </Link>
        <span>/</span>
        <span className="truncate font-medium text-neutral-200">{primaryTitle}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-12">
        {/* Image Gallery */}
        <div className="lg:col-span-6">
          <ProductGallery imageUrls={product.imageUrls} title={primaryTitle} />
        </div>

        {/* Product Info & Specs */}
        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1 rounded border border-orange-500/30 bg-orange-500/15 px-2.5 py-1 text-xs font-semibold text-orange-400">
              <CategoryIcon category={product.category} className="h-3.5 w-3.5" />
              {product.category}
            </span>
            <span className="rounded border border-neutral-800 bg-neutral-900 px-2.5 py-1 font-mono text-xs text-neutral-300">
              SKU: {product.sku}
            </span>
          </div>

          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            {primaryTitle}
          </h1>
          {secondaryTitle && (
            <p className="mt-1.5 text-lg font-medium text-neutral-400">{secondaryTitle}</p>
          )}

          {/* Price Block */}
          <div className="mt-6 rounded-lg border border-neutral-800 bg-neutral-900 p-5">
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="text-3xl font-semibold text-orange-400">
                {formatHkdFromCents(product.unitPriceCents)}
              </span>
              <span className="text-sm text-neutral-400">/ {product.unit}</span>
            </div>
            <p className="mt-1.5 text-xs text-neutral-400">
              {t(
                locale,
                "所有價格均以港幣計算。大量訂購或訂造尺寸可另議優惠並提供正式報價單。",
                `${DEFAULT_COMPANY_PROFILE.currencyNote}. Bulk order pricing & custom sizing available upon formal quotation.`,
              )}
            </p>
          </div>

          {/* Descriptions */}
          {(product.descriptionEn || product.descriptionZh) && (
            <div className="mt-6 space-y-3 text-sm leading-relaxed text-neutral-300">
              {locale === "zh" ? (
                <>
                  {product.descriptionZh && (
                    <p className="whitespace-pre-line">{product.descriptionZh}</p>
                  )}
                  {product.descriptionEn && (
                    <p
                      className={`whitespace-pre-line ${
                        product.descriptionZh
                          ? "border-t border-neutral-800 pt-3 text-neutral-400"
                          : "text-neutral-300"
                      }`}
                    >
                      {product.descriptionEn}
                    </p>
                  )}
                </>
              ) : (
                <>
                  {product.descriptionEn && (
                    <p className="whitespace-pre-line">{product.descriptionEn}</p>
                  )}
                  {product.descriptionZh && (
                    <p
                      className={`whitespace-pre-line ${
                        product.descriptionEn
                          ? "border-t border-neutral-800 pt-3 text-neutral-400"
                          : "text-neutral-300"
                      }`}
                    >
                      {product.descriptionZh}
                    </p>
                  )}
                </>
              )}
            </div>
          )}

          {/* Specifications Table */}
          <div className="mt-7 overflow-hidden rounded-lg border border-neutral-800 bg-neutral-900">
            <div className="border-b border-neutral-800 bg-black/60 px-4 py-2.5 text-xs font-semibold tracking-wider text-neutral-300 uppercase">
              {t(locale, "產品規格", "Specifications")}
            </div>
            <dl className="divide-y divide-neutral-800 text-sm">
              <div className="grid grid-cols-3 gap-4 px-4 py-3">
                <dt className="font-medium text-neutral-400">
                  {t(locale, "產品編號 (SKU)", "SKU")}
                </dt>
                <dd className="col-span-2 font-mono text-white">{product.sku}</dd>
              </div>
              <div className="grid grid-cols-3 gap-4 px-4 py-3">
                <dt className="font-medium text-neutral-400">
                  {t(locale, "尺寸 (長×闊×高)", "Dimensions (L×W×H)")}
                </dt>
                <dd className="col-span-2 text-white">
                  {product.lengthMm || product.widthMm || product.heightMm ? (
                    <span>
                      {[
                        product.lengthMm
                          ? `${t(locale, "長", "L")} ${product.lengthMm}mm`
                          : null,
                        product.widthMm
                          ? `${t(locale, "闊", "W")} ${product.widthMm}mm`
                          : null,
                        product.heightMm
                          ? `${t(locale, "高", "H")} ${product.heightMm}mm`
                          : null,
                      ]
                        .filter(Boolean)
                        .join(" × ")}
                    </span>
                  ) : (
                    product.dimensionsText ||
                    t(locale, "可按現場度尺訂造", "Custom dimensions available upon site check")
                  )}
                </dd>
              </div>
              <div className="grid grid-cols-3 gap-4 px-4 py-3">
                <dt className="font-medium text-neutral-400">
                  {t(locale, "物料", "Materials")}
                </dt>
                <dd className="col-span-2 text-white">
                  {product.materials.length > 0 ? product.materials.join(", ") : "—"}
                </dd>
              </div>
              <div className="grid grid-cols-3 gap-4 px-4 py-3">
                <dt className="font-medium text-neutral-400">
                  {t(locale, "顏色", "Colors")}
                </dt>
                <dd className="col-span-2 text-white">
                  {product.colors.length > 0 ? product.colors.join(", ") : "—"}
                </dd>
              </div>
              <div className="grid grid-cols-3 gap-4 px-4 py-3">
                <dt className="font-medium text-neutral-400">
                  {t(locale, "計價單位", "Unit")}
                </dt>
                <dd className="col-span-2 text-white">{product.unit}</dd>
              </div>
            </dl>
          </div>

          {/* Quick Ordering Facts (SEO & GEO) */}
          <div className="mt-5 rounded-lg border border-orange-500/20 bg-orange-500/5 p-4 text-xs text-neutral-300">
            <p className="font-semibold text-orange-400">
              {t(locale, "採購摘要", "Quick Ordering Facts")}
            </p>
            <p className="mt-1.5 leading-relaxed">
              {t(
                locale,
                `${primaryTitle} (${product.sku}) 參考單價為 ${formatHkdFromCents(product.unitPriceCents)} / ${product.unit}。交貨及安裝期按訂購數量及訂造要求於正式報價單確認，標準付款條款為貨到支票結算。`,
                `${product.titleEn} (${product.sku}) is available in Hong Kong at ${formatHkdFromCents(product.unitPriceCents)} per ${product.unit}${product.dimensionsText ? ` (${product.dimensionsText})` : ""}. Delivery & installation schedule is confirmed per order on the official quotation. Payment: ${DEFAULT_COMPANY_PROFILE.defaultPaymentTerms}`,
              )}
            </p>
          </div>

          {/* Trade Assurances */}
          <ul className="mt-5 space-y-1.5 text-xs text-neutral-400">
            <li className="flex items-center gap-2">
              <Check className="h-3.5 w-3.5 text-orange-400" />
              <span>
                {t(
                  locale,
                  "按訂單款式及項目進度靈活安排送貨及專業安裝",
                  "Flexible delivery & on-site installation scheduled per quotation",
                )}
              </span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-3.5 w-3.5 text-orange-400" />
              <span>
                {t(
                  locale,
                  "香港工程訂單可安排免費上門度尺",
                  "Free Hong Kong site measurement for project orders",
                )}
              </span>
            </li>
          </ul>

          {/* CTAs */}
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href={quoteHref}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-orange-500 px-5 py-3 text-sm font-semibold text-neutral-950 shadow-xs transition-colors hover:bg-orange-400 sm:flex-initial"
            >
              <span>{t(locale, "索取此產品報價", "Request Quote")}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={`tel:${DEFAULT_COMPANY_PROFILE.phone.replace(/\s+/g, "")}`}
              className="inline-flex items-center justify-center gap-2 rounded-md border border-neutral-700 bg-neutral-900 px-5 py-3 text-sm font-medium text-neutral-100 transition-colors hover:border-orange-500/50 hover:bg-neutral-800"
            >
              <Phone className="h-4 w-4 text-orange-400" />
              <span>Tel: {DEFAULT_COMPANY_PROFILE.phone}</span>
            </a>
          </div>

          <div className="mt-6">
            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-400 hover:text-orange-400"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{t(locale, "返回產品目錄", "Back to Products")}</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
