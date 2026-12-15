import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Building, Calendar, MapPin } from "lucide-react";
import { formatHkdFromCents } from "@repo/shared";
import { getCase } from "@/lib/api";
import { ArchitecturalPlaceholder } from "@/components/public/ArchitecturalPlaceholder";

export const dynamic = "force-dynamic";

interface CaseDetailPageProps {
  params: Promise<{ slug: string }>;
}

function formatCompletedDate(dateStr: string | null): string | null {
  if (!dateStr) return null;
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString("en-HK", {
    year: "numeric",
    month: "long",
  });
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
  return {
    title: caseItem.titleZh ? `${caseItem.titleEn} (${caseItem.titleZh})` : caseItem.titleEn,
    description: caseItem.summaryEn,
  };
}

export default async function CaseDetailPage({ params }: CaseDetailPageProps) {
  const { slug } = await params;
  const caseItem = await getCase(slug);

  if (!caseItem) {
    notFound();
  }

  const completedLabel = formatCompletedDate(caseItem.completedAt);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-neutral-400">
        <Link href="/" className="hover:text-orange-400">
          首頁 / Home
        </Link>
        <span>/</span>
        <Link href="/cases" className="hover:text-orange-400">
          項目案例 / Projects
        </Link>
        <span>/</span>
        <span className="truncate font-medium text-neutral-200">{caseItem.titleEn}</span>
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
          {caseItem.titleEn}
        </h1>
        {caseItem.titleZh && (
          <p className="mt-2 text-lg font-medium text-neutral-400">{caseItem.titleZh}</p>
        )}

        <div className="mt-5 flex flex-wrap gap-6 text-sm text-neutral-400">
          {caseItem.clientName && (
            <div className="flex items-center gap-2">
              <Building className="h-4 w-4 text-orange-400" />
              <span>
                <span className="text-neutral-500">Client: </span>
                <strong className="font-medium text-white">{caseItem.clientName}</strong>
              </span>
            </div>
          )}
          {caseItem.location && (
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-orange-400" />
              <span>
                <span className="text-neutral-500">Location: </span>
                <strong className="font-medium text-white">{caseItem.location}</strong>
              </span>
            </div>
          )}
          {completedLabel && (
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-orange-400" />
              <span>
                <span className="text-neutral-500">Completed: </span>
                <strong className="font-medium text-white">{completedLabel}</strong>
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Summary & Gallery */}
      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 className="text-xs font-semibold tracking-wider text-orange-400 uppercase">
            項目概覽 / Project Summary
          </h2>
          <div className="mt-4 space-y-4 text-sm leading-relaxed text-neutral-300">
            <p className="whitespace-pre-line">{caseItem.summaryEn}</p>
            {caseItem.summaryZh && (
              <p className="whitespace-pre-line border-t border-neutral-800 pt-4 text-neutral-400">
                {caseItem.summaryZh}
              </p>
            )}
          </div>

          <div className="mt-8 rounded-lg border border-neutral-800 bg-neutral-900 p-5">
            <h3 className="text-sm font-semibold text-white">
              正在籌劃類似的寫字樓項目？
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-neutral-400">
              Planning a similar workspace? Share your floor plan or headcount with our
              Kwun Tong team for an itemized HKD quotation.
            </p>
            <Link
              href={`/contact?project=${encodeURIComponent(caseItem.titleEn)}`}
              className="mt-4 inline-flex items-center gap-2 rounded-md bg-orange-500 px-4 py-2.5 text-xs font-semibold text-neutral-950 transition-colors hover:bg-orange-400"
            >
              <span>索取類似工程報價 / Request Project Quote</span>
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
                    alt={`${caseItem.titleEn} photo ${idx + 1}`}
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
            項目採用家俬 / Featured Furniture Installed
          </h2>
          <h3 className="mt-1 text-2xl font-semibold text-white">
            Linked Catalog Products
          </h3>

          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {caseItem.products.map((product) => {
              const coverUrl = product.imageUrls[0] ?? null;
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
                        alt={product.titleEn}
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
                        {product.titleEn}
                      </h4>
                      {product.titleZh && (
                        <p className="mt-1 line-clamp-1 text-xs text-neutral-400">
                          {product.titleZh}
                        </p>
                      )}
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-neutral-800 pt-2.5">
                      <span className="text-sm font-semibold text-orange-400">
                        {formatHkdFromCents(product.unitPriceCents)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-neutral-400 group-hover:text-orange-400">
                        <span>查看</span>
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
          <span>返回項目案例 / Back to Projects</span>
        </Link>
      </div>
    </div>
  );
}
