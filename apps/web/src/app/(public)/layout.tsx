import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getServerLocale } from "@/lib/i18n-server";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";

export const metadata: Metadata = {
  title: {
    default: "Excellent Office Furniture Limited | 卓越辦公家俬有限公司",
    template: "%s | Excellent Office Furniture Limited",
  },
  description:
    "Over 30 years supplying Hong Kong offices with modular workstations, acoustic partitions, ergonomic seating, filing storage, and turnkey commercial fit-out.",
};

export default async function PublicLayout({ children }: { children: ReactNode }) {
  const locale = await getServerLocale();

  return (
    <div className="flex min-h-screen flex-col bg-neutral-950 text-neutral-100">
      <SiteHeader locale={locale} />
      <main className="flex-1">{children}</main>
      <SiteFooter locale={locale} />
    </div>
  );
}
