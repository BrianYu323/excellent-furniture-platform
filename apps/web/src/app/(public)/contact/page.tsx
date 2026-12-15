import type { Metadata } from "next";
import { Building2, Clock, MapPin, Phone, Ruler } from "lucide-react";
import { DEFAULT_COMPANY_PROFILE } from "@repo/shared";
import { ContactForm } from "@/components/public/ContactForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "聯絡我們及索取報價 / Contact & Request a Quote",
  description:
    "Contact Excellent Office Furniture Limited in Kwun Tong, Kowloon (Tel: 2545 0405) for B2B office furniture quotations and site measurement.",
};

interface ContactPageProps {
  searchParams: Promise<{
    product?: string;
    sku?: string;
    project?: string;
  }>;
}

function buildInitialMessage(params: {
  product?: string;
  sku?: string;
  project?: string;
}): string {
  if (params.product) {
    const skuPart = params.sku ? ` (SKU: ${params.sku})` : "";
    return `查詢產品報價 / Product Quotation Request: ${params.product}${skuPart}\n數量 / Quantity: \n送貨及安裝要求 / Notes: `;
  }
  if (params.project) {
    return `查詢類似項目方案 / Project Reference Inquiry: ${params.project}\n預算或預計工作位數量 / Headcount & Scope: `;
  }
  return "";
}

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const resolved = await searchParams;
  const initialMessage = buildInitialMessage({
    product: resolved.product?.trim(),
    sku: resolved.sku?.trim(),
    project: resolved.project?.trim(),
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="border-b border-neutral-800 pb-8">
        <p className="text-xs font-semibold tracking-wider text-orange-400 uppercase">
          聯絡我們 / Contact &amp; Quotation
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Request a B2B Office Furniture Quote
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-neutral-400">
          歡迎透過以下表格遞交報價查詢，或致電我們觀塘陳列室及辦事處。我們提供商業報價單（SQ）、上門度尺及寫字樓工程配套諮詢。
        </p>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        {/* Office Info Sidebar */}
        <aside className="space-y-6 lg:col-span-5">
          <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-6 shadow-2xs sm:p-7">
            <div className="flex items-center gap-3 border-b border-neutral-800 pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-orange-500 text-sm font-bold text-neutral-950">
                {DEFAULT_COMPANY_PROFILE.nameZh}
              </div>
              <div>
                <h2 className="text-base font-semibold text-white">
                  {DEFAULT_COMPANY_PROFILE.nameLegalEn}
                </h2>
                <p className="text-xs text-neutral-400">卓越辦公家俬有限公司</p>
              </div>
            </div>

            <dl className="mt-5 space-y-5 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-orange-400" />
                <div>
                  <dt className="font-medium text-white">
                    辦事處及陳列室地址 / Office &amp; Showroom
                  </dt>
                  <dd className="mt-1 leading-relaxed text-neutral-300">
                    {DEFAULT_COMPANY_PROFILE.addressEn}
                  </dd>
                  <dd className="mt-1 text-xs text-neutral-400">
                    九龍觀塘偉業街221號美德工業大廈2樓F座229室
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-orange-400" />
                <div>
                  <dt className="font-medium text-white">電話 / Telephone</dt>
                  <dd className="mt-1">
                    <a
                      href={`tel:${DEFAULT_COMPANY_PROFILE.phone.replace(/\s+/g, "")}`}
                      className="text-base font-semibold text-orange-400 hover:underline"
                    >
                      {DEFAULT_COMPANY_PROFILE.phone}
                    </a>
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-orange-400" />
                <div>
                  <dt className="font-medium text-white">
                    辦公時間 / Business Hours
                  </dt>
                  <dd className="mt-1 text-neutral-300">
                    Monday – Friday: 09:00 – 18:00
                    <br />
                    Saturday: 09:00 – 13:00 (By Appointment)
                    <br />
                    Sunday &amp; Public Holidays: Closed
                  </dd>
                </div>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-orange-500/30 bg-gradient-to-br from-neutral-900 to-orange-950/30 p-6 text-neutral-200">
            <div className="flex items-center gap-2 text-orange-400">
              <Ruler className="h-4 w-4" />
              <span className="text-xs font-semibold tracking-wider uppercase">
                免費現場度尺 / Site Measurement
              </span>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-neutral-300">
              需要配合平面圖規劃屏風或工作檯位？提交查詢時可附上工程地址，我們會安排專員上門度尺並準備正式港幣報價單。
            </p>
            <div className="mt-4 flex items-center gap-2 text-xs text-neutral-400">
              <Building2 className="h-4 w-4 text-orange-400" />
              <span>{DEFAULT_COMPANY_PROFILE.defaultDeliveryTerms}</span>
            </div>
          </div>
        </aside>

        {/* Inquiry Form */}
        <section className="lg:col-span-7">
          <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-6 shadow-2xs sm:p-8">
            <h2 className="text-xl font-semibold text-white">
              網上報價及查詢表格 / Online Inquiry Form
            </h2>
            <p className="mt-1 text-xs text-neutral-400">
              請填寫您的聯絡資料及需求，我們的團隊會盡快與您聯繫。
            </p>
            <div className="mt-6">
              <ContactForm initialMessage={initialMessage} />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
