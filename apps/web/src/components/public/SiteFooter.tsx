import Link from "next/link";
import { ArrowRight, Clock, MapPin, Phone, Printer } from "lucide-react";
import { DEFAULT_COMPANY_PROFILE } from "@repo/shared";
import { t, type SiteLocale } from "@/lib/i18n";
import { COMPANY_FAX } from "@/lib/seo";

interface SiteFooterProps {
  locale: SiteLocale;
}

export function SiteFooter({ locale }: SiteFooterProps) {
  return (
    <footer className="border-t border-neutral-800 bg-black text-neutral-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-md border border-orange-500/40 bg-white p-0.5">
                <img
                  src="/images/logo.jpg"
                  alt="Excellent Office Furniture Limited Logo"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <h2 className="text-base font-semibold tracking-wide text-white">
                  {t(locale, "卓越辦公家俬有限公司", DEFAULT_COMPANY_PROFILE.nameLegalEn)}
                </h2>
                <p className="text-xs text-neutral-400">
                  {t(locale, DEFAULT_COMPANY_PROFILE.nameLegalEn, "卓越辦公家俬有限公司")}
                </p>
              </div>
            </div>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-neutral-400">
              {t(
                locale,
                "專為香港商業寫字樓、機構及企業提供模組化工作檯組、隔音屏風、人體工學座椅及一站式寫字樓工程方案。",
                "Serving Hong Kong commercial offices, institutions, and enterprise workspaces with modular workstations, acoustic partitions, ergonomic seating, and bespoke fit-out solutions.",
              )}
            </p>

            <p className="mt-4 inline-flex items-center rounded border border-orange-500/30 bg-orange-500/10 px-3 py-1.5 text-xs font-medium text-orange-300">
              {DEFAULT_COMPANY_PROFILE.currency} ·{" "}
              {t(locale, "所有價格均以港幣計算", DEFAULT_COMPANY_PROFILE.currencyNote)}
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold tracking-wider text-neutral-400 uppercase">
              {t(locale, "快速連結", "Quick Links")}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 text-neutral-300 transition-colors hover:text-orange-400"
                >
                  <ArrowRight className="h-3.5 w-3.5 text-orange-400" />
                  <span>{t(locale, "首頁", "Home")}</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/products"
                  className="inline-flex items-center gap-1.5 text-neutral-300 transition-colors hover:text-orange-400"
                >
                  <ArrowRight className="h-3.5 w-3.5 text-orange-400" />
                  <span>{t(locale, "產品目錄", "Products")}</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/cases"
                  className="inline-flex items-center gap-1.5 text-neutral-300 transition-colors hover:text-orange-400"
                >
                  <ArrowRight className="h-3.5 w-3.5 text-orange-400" />
                  <span>{t(locale, "項目案例", "Projects")}</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-1.5 text-neutral-300 transition-colors hover:text-orange-400"
                >
                  <ArrowRight className="h-3.5 w-3.5 text-orange-400" />
                  <span>{t(locale, "索取報價", "Request a Quote")}</span>
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold tracking-wider text-neutral-400 uppercase">
              {t(locale, "陳列室及辦事處", "Showroom & Office")}
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-neutral-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" />
                <span>
                  {t(
                    locale,
                    "九龍觀塘偉業街221號美德工業大廈2樓F座229室",
                    DEFAULT_COMPANY_PROFILE.addressEn,
                  )}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-orange-400" />
                <a
                  href={`tel:${DEFAULT_COMPANY_PROFILE.phone.replace(/\s+/g, "")}`}
                  className="font-medium text-white transition-colors hover:text-orange-400"
                >
                  Tel: {DEFAULT_COMPANY_PROFILE.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Printer className="h-4 w-4 shrink-0 text-orange-400" />
                <span className="font-medium text-neutral-200">
                  Fax: {COMPANY_FAX}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" />
                <span>
                  {t(
                    locale,
                    "星期一至五 09:00 – 18:00 · 星期六 09:00 – 13:00 (敬請預約)",
                    "Mon – Fri 09:00 – 18:00 · Sat 09:00 – 13:00 (By Appointment)",
                  )}
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-neutral-800 pt-6 text-xs text-neutral-500 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {DEFAULT_COMPANY_PROFILE.nameLegalEn}. All rights
            reserved.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <span>{t(locale, "香港九龍觀塘", "Kwun Tong, Kowloon, Hong Kong")}</span>
            <Link
              href="/llms.txt"
              className="text-neutral-500 transition-colors hover:text-orange-400"
            >
              AI Summary
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
