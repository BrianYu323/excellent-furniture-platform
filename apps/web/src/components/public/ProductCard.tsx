import Link from "next/link";
import { ArrowRight, Ruler } from "lucide-react";
import { formatHkdFromCents } from "@repo/shared";
import type { ProductDto } from "@/lib/api";
import { t, type SiteLocale } from "@/lib/i18n";
import { ArchitecturalPlaceholder } from "./ArchitecturalPlaceholder";

interface ProductCardProps {
  product: Pick<
    ProductDto,
    | "id"
    | "slug"
    | "titleEn"
    | "titleZh"
    | "category"
    | "dimensionsText"
    | "unit"
    | "unitPriceCents"
    | "imageUrls"
  >;
  locale?: SiteLocale;
}

export function ProductCard({ product, locale = "zh" }: ProductCardProps) {
  const coverUrl = product.imageUrls[0] ?? null;
  const href = `/products/${encodeURIComponent(product.slug || product.id)}`;
  const primaryTitle =
    locale === "zh" ? product.titleZh || product.titleEn : product.titleEn;
  const secondaryTitle =
    locale === "zh"
      ? product.titleZh
        ? product.titleEn
        : null
      : product.titleZh;

  return (
    <Link
      href={href}
      className="group flex flex-col overflow-hidden rounded-lg border border-neutral-800 bg-neutral-900 transition-all hover:-translate-y-0.5 hover:border-orange-500/60 hover:shadow-lg hover:shadow-orange-500/5"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-neutral-800 bg-neutral-950">
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={primaryTitle}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <ArchitecturalPlaceholder variant="product" />
        )}
        <span className="absolute top-3 left-3 rounded border border-orange-500/30 bg-black/85 px-2.5 py-1 text-[11px] font-medium tracking-wide text-orange-300 backdrop-blur-xs">
          {product.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <h3 className="line-clamp-2 text-base font-semibold text-white transition-colors group-hover:text-orange-400">
            {primaryTitle}
          </h3>
          {secondaryTitle && (
            <p className="mt-1 line-clamp-1 text-sm text-neutral-400">{secondaryTitle}</p>
          )}
          {product.dimensionsText && (
            <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs text-neutral-400">
              <Ruler className="h-3.5 w-3.5 shrink-0 text-orange-400" />
              <span className="line-clamp-1">{product.dimensionsText}</span>
            </p>
          )}
        </div>

        <div className="mt-4 flex items-end justify-between border-t border-neutral-800 pt-3.5">
          <div>
            <span className="text-lg font-semibold text-orange-400">
              {formatHkdFromCents(product.unitPriceCents)}
            </span>
            <span className="ml-1 text-xs text-neutral-400">/ {product.unit}</span>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-neutral-400 transition-colors group-hover:text-orange-400">
            <span>{t(locale, "詳情", "View")}</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
