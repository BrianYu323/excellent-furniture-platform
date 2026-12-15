import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Phone, Tag } from "lucide-react";
import { DEFAULT_COMPANY_PROFILE, formatHkdFromCents } from "@repo/shared";
import { getProduct } from "@/lib/api";
import { ProductGallery } from "@/components/public/ProductGallery";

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
  return {
    title: product.titleZh ? `${product.titleEn} (${product.titleZh})` : product.titleEn,
    description: product.descriptionEn,
  };
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    notFound();
  }

  const quoteHref = `/contact?product=${encodeURIComponent(product.titleEn)}&sku=${encodeURIComponent(product.sku)}`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-neutral-400">
        <Link href="/" className="hover:text-orange-400">
          首頁 / Home
        </Link>
        <span>/</span>
        <Link href="/products" className="hover:text-orange-400">
          產品目錄 / Products
        </Link>
        <span>/</span>
        <Link
          href={`/products?category=${encodeURIComponent(product.category)}`}
          className="hover:text-orange-400"
        >
          {product.category}
        </Link>
        <span>/</span>
        <span className="truncate font-medium text-neutral-200">{product.titleEn}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-12">
        {/* Image Gallery */}
        <div className="lg:col-span-6">
          <ProductGallery imageUrls={product.imageUrls} title={product.titleEn} />
        </div>

        {/* Product Info & Specs */}
        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1 rounded border border-orange-500/30 bg-orange-500/15 px-2.5 py-1 text-xs font-semibold text-orange-400">
              <Tag className="h-3.5 w-3.5" />
              {product.category}
            </span>
            <span className="rounded border border-neutral-800 bg-neutral-900 px-2.5 py-1 font-mono text-xs text-neutral-300">
              SKU: {product.sku}
            </span>
          </div>

          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            {product.titleEn}
          </h1>
          {product.titleZh && (
            <p className="mt-1.5 text-lg font-medium text-neutral-400">{product.titleZh}</p>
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
              {DEFAULT_COMPANY_PROFILE.currencyNote}. Bulk order pricing &amp; custom sizing
              available upon formal quotation.
            </p>
          </div>

          {/* Descriptions */}
          <div className="mt-6 space-y-3 text-sm leading-relaxed text-neutral-300">
            <p className="whitespace-pre-line">{product.descriptionEn}</p>
            {product.descriptionZh && (
              <p className="whitespace-pre-line border-t border-neutral-800 pt-3 text-neutral-400">
                {product.descriptionZh}
              </p>
            )}
          </div>

          {/* Specifications Table */}
          <div className="mt-7 overflow-hidden rounded-lg border border-neutral-800 bg-neutral-900">
            <div className="border-b border-neutral-800 bg-black/60 px-4 py-2.5 text-xs font-semibold tracking-wider text-neutral-300 uppercase">
              產品規格 / Specifications
            </div>
            <dl className="divide-y divide-neutral-800 text-sm">
              <div className="grid grid-cols-3 gap-4 px-4 py-3">
                <dt className="font-medium text-neutral-400">SKU / 編號</dt>
                <dd className="col-span-2 font-mono text-white">{product.sku}</dd>
              </div>
              <div className="grid grid-cols-3 gap-4 px-4 py-3">
                <dt className="font-medium text-neutral-400">Dimensions / 尺寸</dt>
                <dd className="col-span-2 text-white">
                  {product.dimensionsText || "Custom dimensions available upon site check"}
                </dd>
              </div>
              <div className="grid grid-cols-3 gap-4 px-4 py-3">
                <dt className="font-medium text-neutral-400">Materials / 物料</dt>
                <dd className="col-span-2 text-white">
                  {product.materials.length > 0 ? product.materials.join(", ") : "—"}
                </dd>
              </div>
              <div className="grid grid-cols-3 gap-4 px-4 py-3">
                <dt className="font-medium text-neutral-400">Colors / 顏色</dt>
                <dd className="col-span-2 text-white">
                  {product.colors.length > 0 ? product.colors.join(", ") : "—"}
                </dd>
              </div>
              <div className="grid grid-cols-3 gap-4 px-4 py-3">
                <dt className="font-medium text-neutral-400">Unit / 計價單位</dt>
                <dd className="col-span-2 text-white">{product.unit}</dd>
              </div>
            </dl>
          </div>

          {/* Trade Assurances */}
          <ul className="mt-5 space-y-1.5 text-xs text-neutral-400">
            <li className="flex items-center gap-2">
              <Check className="h-3.5 w-3.5 text-orange-400" />
              <span>{DEFAULT_COMPANY_PROFILE.defaultDeliveryTerms}</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-3.5 w-3.5 text-orange-400" />
              <span>Free Hong Kong site measurement for project orders</span>
            </li>
          </ul>

          {/* CTAs */}
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href={quoteHref}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-orange-500 px-5 py-3 text-sm font-semibold text-neutral-950 shadow-xs transition-colors hover:bg-orange-400 sm:flex-initial"
            >
              <span>索取此產品報價 / Request Quote</span>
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
              <span>返回產品目錄 / Back to Products</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
