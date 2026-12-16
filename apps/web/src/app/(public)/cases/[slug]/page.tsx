import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Building, MapPin } from "lucide-react";
import { formatHkdFromCents } from "@repo/shared";
import { getCase } from "@/lib/api";
import { t } from "@/lib/i18n";
import { getServerLocale } from "@/lib/i18n-server";
import { buildBreadcrumbJsonLd, buildCaseStudyJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { ArchitecturalPlaceholder } from "@/components/public/ArchitecturalPlaceholder";

export const dynamic = "force-dynamic";

interface CaseDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: CaseDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const caseItem = await getCase(slug);
  if (!caseItem) {
    return {
      title: "Case Study Not Found",
    };
  }
  const title = caseItem.titleZh
    ? `${caseItem.titleEn} (${caseItem.titleZh})`
    : caseItem.titleEn;
  const canonicalPath = `/cases/${encodeURIComponent(caseItem.slug)}`;
  const description =
    caseItem.summaryEn || caseItem.summaryZh || caseItem.titleEn;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title,
      description,
      type: "article",
      url: canonicalPath,
      ...(caseItem.imageUrls[0] ? { images: [caseItem.imageUrls[0]] } : {}),
    },
  };
}

export default async function CaseDetailPage({ params }: CaseDetailPageProps) {
  const [{ slug }, locale] = await Promise.all([params, getServerLocale()]);
  const caseItem = await getCase(slug);

  if (!caseItem) {
    notFound();
  }

  const primaryTitle =
    locale === "zh" ? caseItem.titleZh || caseItem.titleEn : caseItem.titleEn;
  const secondaryTitle =
    locale === "zh"
      ? caseItem.titleZh
        ? caseItem.titleEn
        : null
      : caseItem.titleZh;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <JsonLd data={buildCaseStudyJsonLd(caseItem)} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Projects", path: "/cases" },
          { name: caseItem.titleEn, path: `/cases/${encodeURIComponent(caseItem.slug)}` },
        ])}
      />
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-neutral-400">
        <Link href="/" className="hover:text-orange-400">
          {t(locale, "首頁", "Home")}
        </Link>
        <span>/</span>
        <Link href="/cases" className="hover:text-orange-400">
          {t(locale, "項目案例", "Projects")}
        </Link>
        <span>/</span>
        <span className="truncate font-medium text-neutral-200">{primaryTitle}</span>
      </nav>

      {/* Header */}
      <div className="border-b border-neutral-800 pb-8">
        {caseItem.tags.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {caseItem.tags.map((tag) => (
              <span
                key={tag}
                className="rounded border border-orange-500/20 bg-orange-500/15 px-2.5 py-1 text-xs font-semibold text-orange-400"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          {primaryTitle}
        </h1>
        {secondaryTitle && (
          <p className="mt-2 text-lg font-medium text-neutral-400">{secondaryTitle}</p>
        )}

        <div className="mt-5 flex flex-wrap gap-6 text-sm text-neutral-400">
          {caseItem.clientName && (
            <div className="flex items-center gap-2">
              <Building className="h-4 w-4 text-orange-400" />
              <span>
                <span className="text-neutral-500">
                  {t(locale, "客戶：", "Client: ")}
                </span>
                <strong className="font-medium text-white">{caseItem.clientName}</strong>
              </span>
            </div>
          )}
          {caseItem.location && (
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-orange-400" />
              <span>
                <span className="text-neutral-500">
                  {t(locale, "地點：", "Location: ")}
                </span>
                <strong className="font-medium text-white">{caseItem.location}</strong>
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Summary & Gallery */}
      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 className="text-xs font-semibold tracking-wider text-orange-400 uppercase">
            {t(locale, "項目概覽", "Project Summary")}
          </h2>
          {(caseItem.summaryEn || caseItem.summaryZh) && (
            <div className="mt-4 space-y-4 text-sm leading-relaxed text-neutral-300">
              {locale === "zh" ? (
                <>
                  {caseItem.summaryZh && (
                    <p className="whitespace-pre-line">{caseItem.summaryZh}</p>
                  )}
                  {caseItem.summaryEn && (
                    <p
                      className={`whitespace-pre-line ${
                        caseItem.summaryZh
                          ? "border-t border-neutral-800 pt-4 text-neutral-400"
                          : "text-neutral-300"
                      }`}
                    >
                      {caseItem.summaryEn}
                    </p>
                  )}
                </>
              ) : (
                <>
                  {caseItem.summaryEn && (
                    <p className="whitespace-pre-line">{caseItem.summaryEn}</p>
                  )}
                  {caseItem.summaryZh && (
                    <p
                      className={`whitespace-pre-line ${
                        caseItem.summaryEn
                          ? "border-t border-neutral-800 pt-4 text-neutral-400"
                          : "text-neutral-300"
                      }`}
                    >
                      {caseItem.summaryZh}
                    </p>
                  )}
                </>
              )}
            </div>
          )}

          <div className="mt-8 rounded-lg border border-neutral-800 bg-neutral-900 p-5">
            <h3 className="text-sm font-semibold text-white">
              {t(locale, "正在籌劃類似的寫字樓項目？", "Planning a similar workspace?")}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-neutral-400">
              {t(
                locale,
                "歡迎向我們的觀塘團隊提供寫字樓平面圖或預計工作位數量，我們將為您準備正式港幣報價單。",
                "Share your floor plan or headcount with our Kwun Tong team for an itemized HKD quotation.",
              )}
            </p>
            <Link
              href={`/contact?project=${encodeURIComponent(caseItem.titleEn)}`}
              className="mt-4 inline-flex items-center gap-2 rounded-md bg-orange-500 px-4 py-2.5 text-xs font-semibold text-neutral-950 transition-colors hover:bg-orange-400"
            >
              <span>{t(locale, "索取類似工程報價", "Request Project Quote")}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7">
          {caseItem.imageUrls.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {caseItem.imageUrls.map((url, idx) => (
                <div
                  key={`${url}-${idx}`}
                  className={`overflow-hidden rounded-lg border border-neutral-800 bg-neutral-900 ${
                    idx === 0 ? "aspect-[16/10] sm:col-span-2" : "aspect-[4/3]"
                  }`}
                >
                  <img
                    src={url}
                    alt={`${primaryTitle} photo ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="aspect-[16/10] overflow-hidden rounded-lg border border-neutral-800">
              <ArchitecturalPlaceholder variant="project" />
            </div>
          )}
        </div>
      </div>

      {/* Linked Products */}
      {caseItem.products.length > 0 && (
        <section className="mt-14 border-t border-neutral-800 pt-10">
          <h2 className="text-xs font-semibold tracking-wider text-orange-400 uppercase">
            {t(locale, "項目採用家俬", "Featured Furniture Installed")}
          </h2>
          <h3 className="mt-1 text-2xl font-semibold text-white">
            {t(locale, "關聯產品目錄", "Linked Catalog Products")}
          </h3>

          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {caseItem.products.map((product) => {
              const coverUrl = product.imageUrls[0] ?? null;
              const pTitle =
                locale === "zh" ? product.titleZh || product.titleEn : product.titleEn;
              const pSub =
                locale === "zh"
                  ? product.titleZh
                    ? product.titleEn
                    : null
                  : product.titleZh;
              return (
                <Link
                  key={product.id}
                  href={`/products/${encodeURIComponent(product.slug)}`}
                  className="group flex flex-col overflow-hidden rounded-lg border border-neutral-800 bg-neutral-900 transition-all hover:-translate-y-0.5 hover:border-orange-500/60 hover:shadow-lg hover:shadow-orange-500/5"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-neutral-800 bg-neutral-950">
                    {coverUrl ? (
                      <img
                        src={coverUrl}
                        alt={pTitle}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <ArchitecturalPlaceholder variant="product" />
                    )}
                    <span className="absolute top-2.5 left-2.5 rounded border border-orange-500/30 bg-black/85 px-2 py-0.5 text-[11px] font-medium text-orange-300">
                      {product.category}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <h4 className="line-clamp-2 text-sm font-semibold text-white group-hover:text-orange-400">
                        {pTitle}
                      </h4>
                      {pSub && (
                        <p className="mt-1 line-clamp-1 text-xs text-neutral-400">{pSub}</p>
                      )}
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-neutral-800 pt-2.5">
                      <span className="text-sm font-semibold text-orange-400">
                        {formatHkdFromCents(product.unitPriceCents)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-neutral-400 group-hover:text-orange-400">
                        <span>{t(locale, "查看", "View")}</span>
                        <ArrowRight className="h-3 w-3" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <div className="mt-10">
        <Link
          href="/cases"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-400 hover:text-orange-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{t(locale, "返回項目案例", "Back to Projects")}</span>
        </Link>
      </div>
    </div>
  );
}
