import Link from "next/link";
import { ArrowRight, Building, MapPin } from "lucide-react";
import type { CaseDto } from "@/lib/api";
import { t, type SiteLocale } from "@/lib/i18n";
import { ArchitecturalPlaceholder } from "./ArchitecturalPlaceholder";

interface CaseCardProps {
  caseItem: CaseDto;
  locale?: SiteLocale;
}

export function CaseCard({ caseItem, locale = "zh" }: CaseCardProps) {
  const coverUrl = caseItem.imageUrls[0] ?? null;
  const primaryTitle =
    locale === "zh" ? caseItem.titleZh || caseItem.titleEn : caseItem.titleEn;
  const secondaryTitle =
    locale === "zh"
      ? caseItem.titleZh
        ? caseItem.titleEn
        : null
      : caseItem.titleZh;

  return (
    <Link
      href={`/cases/${encodeURIComponent(caseItem.slug)}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-neutral-800 bg-neutral-900 transition-all hover:-translate-y-0.5 hover:border-orange-500/60 hover:shadow-lg hover:shadow-orange-500/5"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-neutral-800 bg-neutral-950">
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={primaryTitle}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <ArchitecturalPlaceholder variant="project" />
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          {caseItem.tags.length > 0 && (
            <div className="mb-2.5 flex flex-wrap gap-1.5">
              {caseItem.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="rounded border border-orange-500/20 bg-orange-500/15 px-2 py-0.5 text-[11px] font-medium text-orange-400"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          <h3 className="line-clamp-2 text-lg font-semibold text-white transition-colors group-hover:text-orange-400">
            {primaryTitle}
          </h3>
          {secondaryTitle && (
            <p className="mt-1 line-clamp-1 text-sm text-neutral-400">{secondaryTitle}</p>
          )}

          <div className="mt-3 space-y-1.5 text-xs text-neutral-400">
            {caseItem.clientName && (
              <p className="flex items-center gap-1.5">
                <Building className="h-3.5 w-3.5 shrink-0 text-orange-400" />
                <span className="truncate">{caseItem.clientName}</span>
              </p>
            )}
            {caseItem.location && (
              <p className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-orange-400" />
                <span className="truncate">{caseItem.location}</span>
              </p>
            )}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-neutral-800 pt-3.5 text-xs font-medium text-orange-400">
          <span>{t(locale, "查看項目詳情", "View Case Study")}</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </div>
      </div>
    </Link>
  );
}
