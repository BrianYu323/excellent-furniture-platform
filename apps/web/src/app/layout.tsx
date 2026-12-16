import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getSiteUrl } from "@/lib/seo";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Excellent Office Furniture Limited | 卓越辦公家俬有限公司",
    template: "%s | Excellent Office Furniture Limited",
  },
  description:
    "Hong Kong B2B commercial office furniture supplier in Kwun Tong: 40mm acoustic office partitions, modular workstations, ergonomic chairs, steel filing cabinets, and turnkey fit-out.",
  keywords: [
    "Hong Kong office furniture",
    "辦公家俬",
    "寫字樓屏風",
    "辦公椅",
    "工作檯組",
    "Kwun Tong office furniture",
    "40mm office partition",
    "turnkey office fit-out Hong Kong",
    "Excellent Office Furniture Limited",
    "卓越辦公家俬",
  ],
  openGraph: {
    type: "website",
    locale: "zh_HK",
    alternateLocale: ["en_HK"],
    siteName: "Excellent Office Furniture Limited | 卓越辦公家俬有限公司",
    title: "Excellent Office Furniture Limited | 卓越辦公家俬有限公司",
    description:
      "Commercial office furniture, 40mm partitions, workstations, and turnkey fit-out in Hong Kong.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Excellent Office Furniture Limited | 卓越辦公家俬有限公司",
    description:
      "Hong Kong B2B commercial office furniture supplier in Kwun Tong (Tel: 2545 0405).",
  },
  icons: {
    icon: "/images/logo.jpg",
    apple: "/images/logo.jpg",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-neutral-950 text-neutral-100 antialiased">{children}</body>
    </html>
  );
}
