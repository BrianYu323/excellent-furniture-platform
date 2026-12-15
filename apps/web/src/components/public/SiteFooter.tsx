import Link from "next/link";
import { MapPin, Phone, Clock, ArrowRight } from "lucide-react";
import { DEFAULT_COMPANY_PROFILE } from "@repo/shared";

export function SiteFooter() {
  return (
    <footer className="border-t border-neutral-800 bg-black text-neutral-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-md border border-orange-500/40 bg-orange-500 text-sm font-bold text-neutral-950">
                {DEFAULT_COMPANY_PROFILE.nameZh}
              </div>
              <div>
                <h2 className="text-base font-semibold tracking-wide text-white">
                  {DEFAULT_COMPANY_PROFILE.nameLegalEn}
                </h2>
                <p className="text-xs text-neutral-400">卓越辦公家俬有限公司</p>
              </div>
            </div>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-neutral-400">
              Serving Hong Kong commercial offices, institutions, and enterprise
              workspaces with modular workstations, acoustic partitions, ergonomic
              seating, and bespoke fit-out solutions.
            </p>

            <p className="mt-4 inline-flex items-center rounded border border-orange-500/30 bg-orange-500/10 px-3 py-1.5 text-xs font-medium text-orange-300">
              {DEFAULT_COMPANY_PROFILE.currency} · {DEFAULT_COMPANY_PROFILE.currencyNote}
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold tracking-wider text-neutral-400 uppercase">
              快速連結 / Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 text-neutral-300 transition-colors hover:text-orange-400"
                >
                  <ArrowRight className="h-3.5 w-3.5 text-orange-400" />
                  <span>首頁 / Home</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/products"
                  className="inline-flex items-center gap-1.5 text-neutral-300 transition-colors hover:text-orange-400"
                >
                  <ArrowRight className="h-3.5 w-3.5 text-orange-400" />
                  <span>產品目錄 / Products</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/cases"
                  className="inline-flex items-center gap-1.5 text-neutral-300 transition-colors hover:text-orange-400"
                >
                  <ArrowRight className="h-3.5 w-3.5 text-orange-400" />
                  <span>項目案例 / Projects</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-1.5 text-neutral-300 transition-colors hover:text-orange-400"
                >
                  <ArrowRight className="h-3.5 w-3.5 text-orange-400" />
                  <span>索取報價 / Request a Quote</span>
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold tracking-wider text-neutral-400 uppercase">
              聯絡資訊 / Showroom &amp; Office
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-neutral-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" />
                <span>{DEFAULT_COMPANY_PROFILE.addressEn}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-orange-400" />
                <a
                  href={`tel:${DEFAULT_COMPANY_PROFILE.phone.replace(/\s+/g, "")}`}
                  className="font-medium text-white transition-colors hover:text-orange-400"
                >
                  {DEFAULT_COMPANY_PROFILE.phone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" />
                <span>Mon – Fri 09:00 – 18:00 · Sat 09:00 – 13:00 (By Appointment)</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-neutral-800 pt-6 text-xs text-neutral-500 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {DEFAULT_COMPANY_PROFILE.nameLegalEn}. All rights
            reserved.
          </p>
          <p>Kwun Tong, Kowloon, Hong Kong</p>
        </div>
      </div>
    </footer>
  );
}
