"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, Menu, Phone, X } from "lucide-react";
import { DEFAULT_COMPANY_PROFILE } from "@repo/shared";

interface NavItem {
  href: string;
  labelZh: string;
  labelEn: string;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/", labelZh: "首頁", labelEn: "Home" },
  { href: "/products", labelZh: "產品目錄", labelEn: "Products" },
  { href: "/cases", labelZh: "項目案例", labelEn: "Projects" },
  { href: "/contact", labelZh: "聯絡我們", labelEn: "Contact" },
];

function isNavActive(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname() ?? "/";
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-800 bg-neutral-950/95 backdrop-blur-md">
      <div className="border-b border-neutral-800 bg-black text-neutral-300">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 text-xs sm:px-6 lg:px-8">
          <p className="truncate font-medium tracking-wide">
            <span className="text-orange-400">{DEFAULT_COMPANY_PROFILE.nameZh}</span>
            <span className="mx-2 text-neutral-600">|</span>
            <span>B2B Office Furniture &amp; Turnkey Fit-Out · Hong Kong</span>
          </p>
          <a
            href={`tel:${DEFAULT_COMPANY_PROFILE.phone.replace(/\s+/g, "")}`}
            className="hidden shrink-0 items-center gap-1.5 font-medium text-neutral-200 transition-colors hover:text-orange-400 sm:inline-flex"
          >
            <Phone className="h-3.5 w-3.5 text-orange-400" />
            <span>Tel: {DEFAULT_COMPANY_PROFILE.phone}</span>
          </a>
        </div>
      </div>

      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex items-center gap-3 focus:outline-none"
          onClick={() => setMobileOpen(false)}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-orange-500/40 bg-orange-500 text-sm font-bold tracking-wider text-neutral-950 shadow-xs transition-colors group-hover:bg-orange-400">
            卓越
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold tracking-wider text-white uppercase sm:text-base">
              Excellent Office Furniture
            </div>
            <div className="truncate text-xs text-neutral-400">
              卓越辦公家俬有限公司 · Kwun Tong
            </div>
          </div>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "border border-orange-500/30 bg-orange-500/15 text-orange-400"
                    : "text-neutral-300 hover:bg-neutral-900 hover:text-white"
                }`}
              >
                <span>{item.labelZh}</span>
                <span className="mx-1 text-neutral-600">/</span>
                <span>{item.labelEn}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/contact"
            className="hidden items-center gap-1.5 rounded-md bg-orange-500 px-4 py-2.5 text-sm font-semibold text-neutral-950 shadow-xs transition-colors hover:bg-orange-400 sm:inline-flex"
          >
            <span>索取報價 / Request a Quote</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>

          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-md border border-neutral-800 bg-neutral-900 p-2 text-neutral-200 transition-colors hover:bg-neutral-800 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-neutral-800 bg-neutral-950 px-4 py-4 shadow-sm lg:hidden">
          <nav aria-label="Mobile" className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "border border-orange-500/30 bg-orange-500/15 text-orange-400"
                      : "text-neutral-300 hover:bg-neutral-900 hover:text-white"
                  }`}
                >
                  <span>
                    {item.labelZh} / {item.labelEn}
                  </span>
                </Link>
              );
            })}
            <Link
              href="/contact"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-md bg-orange-500 px-4 py-2.5 text-sm font-semibold text-neutral-950 transition-colors hover:bg-orange-400"
            >
              <span>索取報價 / Request a Quote</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
