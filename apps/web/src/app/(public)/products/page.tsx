import Link from "next/link";
import type { Metadata } from "next";
import { ChevronLeft, ChevronRight, PackageOpen, Search, X } from "lucide-react";
import { DEFAULT_COMPANY_PROFILE } from "@repo/shared";
import { getProductCategories, getProducts } from "@/lib/api";
import { ProductCard } from "@/components/public/ProductCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "產品目錄 / Products",
  description:
    "Browse commercial office furniture in HKD: modular workstations, partitions, ergonomic seating, filing cabinets, and meeting tables.",
};

interface ProductsPageProps {
  searchParams: Promise<{
    category?: string;
    q?: string;
    page?: string;
  }>;
}

function parsePositivePage(raw?: string): number {
  const parsed = Number.parseInt(raw ?? "1", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

function buildProductsHref(params: {
  category?: string;
  q?: string;
  page?: number;
}): string {
  const search = new URLSearchParams();
  if (params.category) search.set("category", params.category);
  if (params.q) search.set("q", params.q);
  if (params.page && params.page > 1) search.set("page", String(params.page));
  const qs = search.toString();
  return qs ? `/products?${qs}` : "/products";
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const resolved = await searchParams;
  const category = resolved.category?.trim() || undefined;
  const q = resolved.q?.trim() || undefined;
  const page = parsePositivePage(resolved.page);
  const pageSize = 12;

  const [categories, productResult] = await Promise.all([
    getProductCategories(),
    getProducts({ category, q, page, pageSize }),
  ]);

  const filterCategories =
    category && !categories.includes(category)
      ? [category, ...categories]
      : categories;

  const totalPages = Math.max(1, Math.ceil(productResult.total / pageSize));
  const hasFilters = Boolean(category || q);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="border-b border-neutral-800 pb-8">
        <p className="text-xs font-semibold tracking-wider text-orange-400 uppercase">
          產品目錄 / Product Catalog
        </p>
        <div className="mt-2 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Commercial Office Furniture
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-neutral-400">
              所有標準產品均以港幣（HKD）報價，可按寫字樓實際尺寸訂造及安排上門度尺。
              {DEFAULT_COMPANY_PROFILE.currencyNote}.
            </p>
          </div>

          <form
            method="GET"
            action="/products"
            className="flex w-full max-w-md items-center gap-2"
          >
            {category && <input type="hidden" name="category" value={category} />}
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-500" />
              <input
                type="search"
                name="q"
                defaultValue={q ?? ""}
                placeholder="搜尋產品名稱、SKU 或尺寸 / Search..."
                aria-label="Search products"
                className="w-full rounded-md border border-neutral-700 bg-neutral-900 py-2.5 pr-3 pl-9 text-sm text-white placeholder:text-neutral-500 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/25 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="shrink-0 rounded-md bg-orange-500 px-4 py-2.5 text-sm font-semibold text-neutral-950 transition-colors hover:bg-orange-400"
            >
              搜尋 / Search
            </button>
          </form>
        </div>

        {/* Category Filter Pills */}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <Link
            href={buildProductsHref({ q })}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              !category
                ? "border-orange-500 bg-orange-500 font-semibold text-neutral-950"
                : "border-neutral-800 bg-neutral-900 text-neutral-300 hover:border-orange-500/50 hover:text-orange-400"
            }`}
          >
            全部類別 / All
          </Link>
          {filterCategories.map((cat) => {
            const isActive = category === cat;
            return (
              <Link
                key={cat}
                href={buildProductsHref({ category: cat, q })}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  isActive
                    ? "border-orange-500 bg-orange-500 font-semibold text-neutral-950"
                    : "border-neutral-800 bg-neutral-900 text-neutral-300 hover:border-orange-500/50 hover:text-orange-400"
                }`}
              >
                {cat}
              </Link>
            );
          })}

          {hasFilters && (
            <Link
              href="/products"
              className="ml-auto inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium text-neutral-400 hover:bg-neutral-900 hover:text-orange-400"
            >
              <X className="h-3.5 w-3.5" />
              <span>重設篩選 / Clear filters</span>
            </Link>
          )}
        </div>
      </div>

      {/* Results Header */}
      <div className="mt-6 flex items-center justify-between text-xs text-neutral-400">
        <p>
          顯示 {productResult.items.length} 項，共 {productResult.total} 項產品 / Showing{" "}
          {productResult.items.length} of {productResult.total} products
        </p>
        {totalPages > 1 && (
          <p>
            Page {page} of {totalPages}
          </p>
        )}
      </div>

      {/* Product Grid or Graceful Empty State */}
      {productResult.items.length > 0 ? (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {productResult.items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-lg border border-dashed border-neutral-800 bg-neutral-900 px-6 py-14 text-center">
          <PackageOpen className="mx-auto h-10 w-10 text-orange-400" />
          <h2 className="mt-3 text-lg font-semibold text-white">
            {hasFilters
              ? "找不到符合條件的產品 / No Matching Products Found"
              : "產品目錄暫未有公開項目 / Catalog Currently Updating"}
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-neutral-400">
            {hasFilters
              ? "請嘗試更改搜尋關鍵字或切換其他產品類別。"
              : "我們可按您的寫字樓圖則及尺寸需求提供即時報價與目錄參考，歡迎聯絡我們索取報價。"}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {hasFilters && (
              <Link
                href="/products"
                className="rounded-md border border-neutral-700 bg-neutral-950 px-4 py-2 text-sm font-medium text-neutral-200 hover:bg-neutral-800"
              >
                顯示全部產品 / Reset Filters
              </Link>
            )}
            <Link
              href="/contact"
              className="rounded-md bg-orange-500 px-4 py-2 text-sm font-semibold text-neutral-950 hover:bg-orange-400"
            >
              索取客製報價 / Request Custom Quote
            </Link>
          </div>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="mt-10 flex items-center justify-center gap-2"
        >
          {page > 1 ? (
            <Link
              href={buildProductsHref({ category, q, page: page - 1 })}
              className="inline-flex items-center gap-1 rounded-md border border-neutral-800 bg-neutral-900 px-3.5 py-2 text-sm font-medium text-neutral-200 hover:border-orange-500/50 hover:bg-neutral-800"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>上一頁 / Prev</span>
            </Link>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-md border border-neutral-800 bg-neutral-950 px-3.5 py-2 text-sm font-medium text-neutral-600">
              <ChevronLeft className="h-4 w-4" />
              <span>上一頁 / Prev</span>
            </span>
          )}

          <span className="px-3 text-sm font-medium text-neutral-300">
            {page} / {totalPages}
          </span>

          {page < totalPages ? (
            <Link
              href={buildProductsHref({ category, q, page: page + 1 })}
              className="inline-flex items-center gap-1 rounded-md border border-neutral-800 bg-neutral-900 px-3.5 py-2 text-sm font-medium text-neutral-200 hover:border-orange-500/50 hover:bg-neutral-800"
            >
              <span>下一頁 / Next</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-md border border-neutral-800 bg-neutral-950 px-3.5 py-2 text-sm font-medium text-neutral-600">
              <span>下一頁 / Next</span>
              <ChevronRight className="h-4 w-4" />
            </span>
          )}
        </nav>
      )}
    </div>
  );
}
