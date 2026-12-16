import Link from "next/link";
import type { Metadata } from "next";
import { Building2, ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { getCases } from "@/lib/api";
import { t } from "@/lib/i18n";
import { getServerLocale } from "@/lib/i18n-server";
import { buildBreadcrumbJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { CaseCard } from "@/components/public/CaseCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "項目案例 / Projects",
  description:
    "Explore completed commercial office furniture installations and turnkey fit-out case studies across Hong Kong.",
  alternates: {
    canonical: "/cases",
  },
  openGraph: {
    title: "項目案例 / Completed Hong Kong Office Projects",
    description:
      "Real commercial office workstation, partition, and boardroom installations in Hong Kong.",
    url: "/cases",
  },
};

interface CasesPageProps {
  searchParams: Promise<{
    q?: string;
    page?: string;
  }>;
}

function parsePositivePage(raw?: string): number {
  const parsed = Number.parseInt(raw ?? "1", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

function buildCasesHref(params: { q?: string; page?: number }): string {
  const search = new URLSearchParams();
  if (params.q) search.set("q", params.q);
  if (params.page && params.page > 1) search.set("page", String(params.page));
  const qs = search.toString();
  return qs ? `/cases?${qs}` : "/cases";
}

export default async function CasesPage({ searchParams }: CasesPageProps) {
  const [resolved, locale] = await Promise.all([searchParams, getServerLocale()]);
  const q = resolved.q?.trim() || undefined;
  const page = parsePositivePage(resolved.page);
  const pageSize = 12;

  const caseResult = await getCases({ q, page, pageSize });
  const totalPages = Math.max(1, Math.ceil(caseResult.total / pageSize));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Projects", path: "/cases" },
        ])}
      />
      <div className="border-b border-neutral-800 pb-8">
        <p className="text-xs font-semibold tracking-wider text-orange-400 uppercase">
          {t(locale, "項目案例", "Case Studies")}
        </p>
        <div className="mt-2 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {t(locale, "香港寫字樓完工工程案例", "Completed Office Projects")}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-neutral-400">
              {t(
                locale,
                "過往香港商業寫字樓、機構及學校的辦公家俬配置與工程實績，展示實際場地規劃及配套產品。",
                "Showcasing commercial office installations across Hong Kong Island, Kowloon, and the New Territories.",
              )}
            </p>
          </div>

          <form
            method="GET"
            action="/cases"
            className="flex w-full max-w-md items-center gap-2"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-500" />
              <input
                type="search"
                name="q"
                defaultValue={q ?? ""}
                placeholder={t(locale, "搜尋客戶、地區或項目名稱...", "Search client, district, or title...")}
                aria-label="Search case studies"
                className="w-full rounded-md border border-neutral-700 bg-neutral-900 py-2.5 pr-3 pl-9 text-sm text-white placeholder:text-neutral-500 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/25 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="shrink-0 rounded-md bg-orange-500 px-4 py-2.5 text-sm font-semibold text-neutral-950 transition-colors hover:bg-orange-400"
            >
              {t(locale, "搜尋", "Search")}
            </button>
          </form>
        </div>

        {q && (
          <div className="mt-4 flex items-center gap-2">
            <span className="text-xs text-neutral-400">
              {t(locale, "搜尋關鍵字：", "Query: ")}{" "}
              <strong className="text-white">{q}</strong>
            </span>
            <Link
              href="/cases"
              className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium text-neutral-400 hover:bg-neutral-900 hover:text-orange-400"
            >
              <X className="h-3.5 w-3.5" />
              <span>{t(locale, "清除", "Clear")}</span>
            </Link>
          </div>
        )}
      </div>

      {caseResult.items.length > 0 ? (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {caseResult.items.map((caseItem) => (
            <CaseCard key={caseItem.id} caseItem={caseItem} locale={locale} />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-lg border border-dashed border-neutral-800 bg-neutral-900 px-6 py-14 text-center">
          <Building2 className="mx-auto h-10 w-10 text-orange-400" />
          <h2 className="mt-3 text-lg font-semibold text-white">
            {q
              ? t(locale, "找不到符合條件的項目案例", "No Matching Projects Found")
              : t(locale, "項目案例庫更新中", "Case Studies Updating")}
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-neutral-400">
            {q
              ? t(locale, "請嘗試使用其他關鍵字搜尋或瀏覽全部案例。", "Try another keyword or clear your search filter.")
              : t(
                  locale,
                  "我們擁有多項香港寫字樓實景參考資料，歡迎聯絡我們的營業團隊查詢相關案例及預約度尺。",
                  "Contact our team for Hong Kong office project references and site measurement appointments.",
                )}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {q && (
              <Link
                href="/cases"
                className="rounded-md border border-neutral-700 bg-neutral-950 px-4 py-2 text-sm font-medium text-neutral-200 hover:bg-neutral-800"
              >
                {t(locale, "顯示全部項目", "Show All")}
              </Link>
            )}
            <Link
              href="/contact"
              className="rounded-md bg-orange-500 px-4 py-2 text-sm font-semibold text-neutral-950 hover:bg-orange-400"
            >
              {t(locale, "預約諮詢及索取參考", "Contact Us")}
            </Link>
          </div>
        </div>
      )}

      {totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="mt-10 flex items-center justify-center gap-2"
        >
          {page > 1 ? (
            <Link
              href={buildCasesHref({ q, page: page - 1 })}
              className="inline-flex items-center gap-1 rounded-md border border-neutral-800 bg-neutral-900 px-3.5 py-2 text-sm font-medium text-neutral-200 hover:border-orange-500/50 hover:bg-neutral-800"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>{t(locale, "上一頁", "Prev")}</span>
            </Link>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-md border border-neutral-800 bg-neutral-950 px-3.5 py-2 text-sm font-medium text-neutral-600">
              <ChevronLeft className="h-4 w-4" />
              <span>{t(locale, "上一頁", "Prev")}</span>
            </span>
          )}

          <span className="px-3 text-sm font-medium text-neutral-300">
            {page} / {totalPages}
          </span>

          {page < totalPages ? (
            <Link
              href={buildCasesHref({ q, page: page + 1 })}
              className="inline-flex items-center gap-1 rounded-md border border-neutral-800 bg-neutral-900 px-3.5 py-2 text-sm font-medium text-neutral-200 hover:border-orange-500/50 hover:bg-neutral-800"
            >
              <span>{t(locale, "下一頁", "Next")}</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-md border border-neutral-800 bg-neutral-950 px-3.5 py-2 text-sm font-medium text-neutral-600">
              <span>{t(locale, "下一頁", "Next")}</span>
              <ChevronRight className="h-4 w-4" />
            </span>
          )}
        </nav>
      )}
    </div>
  );
}
