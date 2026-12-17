import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  Compass,
  HelpCircle,
  Phone,
  Printer,
  Ruler,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { DEFAULT_COMPANY_PROFILE } from "@repo/shared";
import type { CaseDto, PaginatedResponse, ProductDto } from "@/lib/api";
import { t, type SiteLocale } from "@/lib/i18n";
import {
  COMPANY_FAX,
  HOME_FAQS,
  buildFaqJsonLd,
  buildOrganizationJsonLd,
  buildWebSiteJsonLd,
} from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { ProductCard } from "@/components/public/ProductCard";
import { CaseCard } from "@/components/public/CaseCard";
import { CategoryIcon } from "@/components/public/CategoryIcon";

interface FallbackCategory {
  key: string;
  titleEn: string;
  titleZh: string;
  descriptionZh: string;
  descriptionEn: string;
}

const FALLBACK_CATEGORIES: FallbackCategory[] = [
  {
    key: "Workstations",
    titleEn: "Modular Workstations",
    titleZh: "組合辦公檯組",
    descriptionZh: "模組化對向工作檯島、走線槽辦公檯及主管 L 型檯組。",
    descriptionEn: "Benching systems, cable-managed desks, and L-shaped team clusters.",
  },
  {
    key: "Partitions",
    titleEn: "Office Partitions",
    titleZh: "間牆及屏風系統",
    descriptionZh: "40mm/60mm 吸音布面、鋁框及清/磨砂玻璃辦公屏風間隔。",
    descriptionEn: "Acoustic fabric, aluminium-framed, and tempered glass desk dividers.",
  },
  {
    key: "Seating",
    titleEn: "Ergonomic Seating",
    titleZh: "人體工學辦公椅",
    descriptionZh: "透氣網背職員椅、真皮大班椅及商務會議室座椅。",
    descriptionEn: "Task chairs, executive leather seating, and conference room chairs.",
  },
  {
    key: "Storage",
    titleEn: "Steel & Timber Storage",
    titleZh: "鋼製及木製文件櫃",
    descriptionZh: "三桶活動矮櫃、橫式文件櫃、捲門鋼櫃及員工儲物櫃。",
    descriptionEn: "Mobile pedestals, lateral filing cabinets, and full-height lockers.",
  },
  {
    key: "Conference",
    titleEn: "Conference & Meeting",
    titleZh: "會議檯及培訓設施",
    descriptionZh: "內置電源出線盒董事會議檯及摺疊移動培訓檯。",
    descriptionEn: "Boardroom tables with integrated power boxes and folding training tables.",
  },
  {
    key: "Fit-Out",
    titleEn: "Turnkey Office Fit-Out",
    titleZh: "寫字樓工程及翻新",
    descriptionZh: "上門度尺、平面圖空間規劃、訂造木工及專業安裝。",
    descriptionEn: "Site measurement, CAD space planning, custom carpentry, and installation.",
  },
];

const VALUE_PROPOSITIONS = [
  {
    icon: Award,
    titleZh: "三十年以上香港經驗",
    titleEn: "30+ Years Serving Hong Kong",
    descZh: "服務港九新界商業寫字樓、大專院校、機構及中小企業，品質可靠。",
    descEn:
      "Trusted by commercial offices, schools, NGOs, and SMEs across Kowloon, Hong Kong Island, and the New Territories.",
  },
  {
    icon: Ruler,
    titleZh: "免費上門度尺規劃",
    titleEn: "On-Site Measurement & Layout",
    descZh: "按實際寫字樓平面尺寸與工作位配置建議，盡用每吋商業空間。",
    descEn:
      "Tailored dimensions and workstation spacing plans designed to maximize floor efficiency and workflow.",
  },
  {
    icon: Truck,
    titleZh: "準時送貨及專業安裝",
    titleEn: "Reliable Delivery & Installation",
    descZh: "按項目進度及產品規格靈活安排交貨期，由經驗師傅團隊準時送貨及現場安裝。",
    descEn:
      "Flexible delivery scheduling tailored to product specifications and project timelines, installed on-site by our experienced team.",
  },
  {
    icon: ShieldCheck,
    titleZh: "清晰港幣報價制度",
    titleEn: "Transparent HKD Quotations",
    descZh: "發出列明型號、尺寸及條款的正式 SQ 港幣報價單，專人跟進。",
    descEn:
      "Itemized official SQ quotations with locked specifications, clear terms, and dedicated sales follow-up.",
  },
];

export interface HomeViewProps {
  locale: SiteLocale;
  categories: string[];
  featuredProducts: PaginatedResponse<ProductDto>;
  featuredCases: PaginatedResponse<CaseDto>;
}

export function HomeView({
  locale,
  categories,
  featuredProducts,
  featuredCases,
}: HomeViewProps) {

  const hasLiveCategories = categories.length > 0;

  return (
    <div>
      <JsonLd data={buildOrganizationJsonLd()} />
      <JsonLd data={buildWebSiteJsonLd()} />
      <JsonLd data={buildFaqJsonLd()} />

      {/* Section 1: Company Introduction Hero (Upgraded Architectural Dark Background) */}
      <section className="relative overflow-hidden border-b border-neutral-800/90 bg-[#070709] text-white">
        {/* Multi-layered architectural ambient spotlights & geometric grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 70% 55% at 85% 15%, rgba(249,115,22,0.22), transparent 65%), radial-gradient(ellipse 55% 45% at 10% 90%, rgba(234,88,12,0.14), transparent 60%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-orange-500/0 via-orange-500/50 to-orange-500/0"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 right-12 h-80 w-80 rounded-full bg-orange-500/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-orange-500/0 via-orange-500/40 to-orange-500/0"
        />

        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 sm:py-18 lg:grid-cols-12 lg:items-center lg:px-8 lg:py-20">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/40 bg-orange-500/10 px-3.5 py-1 text-xs font-medium text-orange-300 backdrop-blur-xs">
              <Compass className="h-3.5 w-3.5 text-orange-400" />
              <span>
                {t(
                  locale,
                  "公司簡介 · 香港商業辦公家俬工程",
                  "About Us · Commercial Office Furniture Hong Kong",
                )}
              </span>
            </div>

            <h1 className="mt-5 text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl lg:leading-[1.15]">
              {t(
                locale,
                "香港商業辦公家俬及一站式寫字樓工程專家",
                "Architectural Office Furniture & Turnkey Fit-Out for Hong Kong Workspaces",
              )}
            </h1>
            <p className="mt-3 text-lg font-medium text-orange-400 sm:text-xl">
              {t(
                locale,
                "卓越辦公家俬有限公司 — 寫字樓屏風、工作檯組、辦公椅及一站式裝修工程",
                "Excellent Office Furniture Limited — Partitions, Workstations, Seating & Turnkey Fit-Out",
              )}
            </p>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-neutral-300 sm:text-base">
              {t(
                locale,
                "立足香港超過三十年，卓越辦公家俬有限公司專為商業寫字樓、大專院校及企業機構提供耐用模組化工作檯組、40mm/60mm 隔音屏風、人體工學座椅、鋼製文件櫃及度身訂造工程方案，由上門度尺到現場安裝一站式跟進。",
                `With over 30 years of B2B craftsmanship in Hong Kong, ${DEFAULT_COMPANY_PROFILE.nameLegalEn} supplies durable workstations, 40mm/60mm acoustic partitions, ergonomic seating, steel filing systems, and complete office fit-out solutions tailored to your floor plan and budget.`,
              )}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="/products"
                className="inline-flex items-center gap-2 rounded-md bg-orange-500 px-5 py-3 text-sm font-semibold text-neutral-950 shadow-sm shadow-orange-500/20 transition-colors hover:bg-orange-400"
              >
                <span>{t(locale, "瀏覽產品目錄", "Browse Catalog")}</span>
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="/cases"
                className="inline-flex items-center gap-2 rounded-md border border-neutral-700 bg-neutral-900/90 px-5 py-3 text-sm font-medium text-neutral-100 transition-colors hover:border-orange-500/50 hover:bg-neutral-800"
              >
                <span>{t(locale, "查看項目實績", "View Projects")}</span>
              </a>
              <a
                href="/contact"
                className="inline-flex items-center gap-2 rounded-md border border-orange-500/30 bg-orange-500/10 px-4 py-3 text-sm font-medium text-orange-300 transition-colors hover:border-orange-400/60 hover:bg-orange-500/20"
              >
                <span>{t(locale, "索取報價", "Request Quote")}</span>
              </a>
            </div>
          </div>

          {/* Stylish Glassmorphic Company Profile Highlights Card */}
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-2xl border border-orange-500/25 bg-neutral-900/75 p-6 shadow-2xl shadow-black/60 backdrop-blur-md sm:p-7">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full bg-orange-500/15 blur-2xl"
              />
              <div className="relative flex items-center justify-between gap-4 border-b border-neutral-800 pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-orange-500/40 bg-white p-0.5 shadow-sm">
                    <img
                      src="/images/logo.jpg"
                      alt="Excellent Office Furniture Limited Logo"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold tracking-widest text-orange-400 uppercase">
                      EST. HONG KONG · 30+ YEARS
                    </p>
                    <p className="mt-0.5 text-base font-semibold text-white">
                      {t(locale, "卓越辦公家俬簡介", "Company Highlights")}
                    </p>
                  </div>
                </div>
              </div>

              <div className="relative mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-neutral-800 bg-black/55 p-3.5">
                  <p className="text-lg font-semibold text-orange-400">
                    {t(locale, "30+ 年", "30+ Yrs")}
                  </p>
                  <p className="mt-1 text-xs leading-snug text-neutral-300">
                    {t(locale, "香港商業工程與寫字樓配套經驗", "Hong Kong commercial office expertise")}
                  </p>
                </div>
                <div className="rounded-xl border border-neutral-800 bg-black/55 p-3.5">
                  <p className="text-lg font-semibold text-orange-400">40mm / 60mm</p>
                  <p className="mt-1 text-xs leading-snug text-neutral-300">
                    {t(locale, "訂造鋁框吸音及玻璃辦公屏風", "Modular acoustic & glass partition systems")}
                  </p>
                </div>
                <div className="rounded-xl border border-neutral-800 bg-black/55 p-3.5">
                  <p className="text-lg font-semibold text-orange-400">
                    {t(locale, "港九新界", "HK-Wide")}
                  </p>
                  <p className="mt-1 text-xs leading-snug text-neutral-300">
                    {t(locale, "免費上門度尺、平面配置及安裝", "On-site measurement, CAD layout & fitting")}
                  </p>
                </div>
                <div className="rounded-xl border border-neutral-800 bg-black/55 p-3.5">
                  <p className="text-lg font-semibold text-orange-400">HKD SQ</p>
                  <p className="mt-1 text-xs leading-snug text-neutral-300">
                    {t(locale, "明碼實價正式報價單及售後跟進", "Itemized official HKD quotations")}
                  </p>
                </div>
              </div>

              <p className="relative mt-4 flex items-center justify-between border-t border-neutral-800/80 pt-3.5 text-xs text-neutral-400">
                <span>
                  {t(locale, "觀塘偉業街陳列室歡迎預約參觀", "Kwun Tong Showroom · By Appointment")}
                </span>
                <a
                  href="#contact-showroom"
                  className="font-medium text-orange-400 hover:text-orange-300"
                >
                  {t(locale, "聯絡資料 ↓", "Contact ↓")}
                </a>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Featured Case Studies (Moved Up) */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-wider text-orange-400 uppercase">
              {t(locale, "項目實績", "Featured Projects")}
            </p>
            <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              {t(locale, "香港寫字樓完工工程案例", "Completed Hong Kong Office Installations")}
            </h2>
          </div>
          <a
            href="/cases"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-orange-400 hover:text-orange-300"
          >
            <span>{t(locale, "查看所有項目", "All Case Studies")}</span>
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>

        {featuredCases.items.length > 0 ? (
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {featuredCases.items.map((caseItem) => (
              <CaseCard key={caseItem.id} caseItem={caseItem} locale={locale} />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-lg border border-dashed border-neutral-800 bg-neutral-900 p-8 text-center">
            <Building2 className="mx-auto h-9 w-9 text-orange-400" />
            <h3 className="mt-3 text-base font-semibold text-white">
              {t(locale, "過往寫字樓工程案例準備中", "Project Portfolio Updating")}
            </h3>
            <p className="mx-auto mt-1.5 max-w-xl text-sm text-neutral-400">
              {t(
                locale,
                "我們正在整理最新香港寫字樓實景照片及參考資料，歡迎聯絡我們索取報價或預約參觀。",
                "Our published project showcase is currently being updated. Contact our team to request reference photos, material samples, or a site visit in Hong Kong.",
              )}
            </p>
            <a
              href="/contact"
              className="mt-5 inline-flex items-center gap-1.5 rounded-md bg-orange-500 px-4 py-2 text-sm font-semibold text-neutral-950 hover:bg-orange-400"
            >
              <span>{t(locale, "聯絡我們預約查詢", "Request Portfolio & Quote")}</span>
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        )}
      </section>

      {/* Section 3: Featured Products (Moved Up) */}
      {featuredProducts.items.length > 0 && (
        <section className="border-y border-neutral-800 bg-neutral-900/40 py-14 lg:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold tracking-wider text-orange-400 uppercase">
                  {t(locale, "精選產品", "Featured Specifications")}
                </p>
                <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  {t(locale, "熱門商業辦公家俬系列", "Ready-to-Quote Commercial Range")}
                </h2>
              </div>
              <a
                href="/products"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-orange-400 hover:text-orange-300"
              >
                <span>{t(locale, "瀏覽全部目錄", "Full Catalog")}</span>
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>

            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.items.map((product) => (
                <ProductCard key={product.id} product={product} locale={locale} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Section 4: Core Categories */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-wider text-orange-400 uppercase">
              {t(locale, "產品類別", "Product Categories")}
            </p>
            <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              {t(locale, "核心辦公家俬系統", "Core Office Furniture Systems")}
            </h2>
          </div>
          <a
            href="/products"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-orange-400 hover:text-orange-300"
          >
            <span>{t(locale, "查看全部產品", "View All Products")}</span>
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>

        {hasLiveCategories ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <a
                key={category}
                href={`/products?category=${encodeURIComponent(category)}`}
                className="group flex items-center justify-between rounded-lg border border-neutral-800 bg-neutral-900 p-5 transition-all hover:border-orange-500/60 hover:bg-neutral-900/90"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-orange-500/20 bg-orange-500/15 text-orange-400 transition-colors group-hover:bg-orange-500 group-hover:text-neutral-950">
                    <CategoryIcon category={category} className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-white group-hover:text-orange-400">
                      {category}
                    </h3>
                    <p className="text-xs text-neutral-400">
                      {t(locale, "瀏覽此類別產品", "Browse category")}
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-neutral-500 transition-transform group-hover:translate-x-0.5 group-hover:text-orange-400" />
              </a>
            ))}
          </div>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FALLBACK_CATEGORIES.map((cat) => (
              <a
                key={cat.key}
                href={`/products?q=${encodeURIComponent(cat.key)}`}
                className="group flex flex-col justify-between rounded-lg border border-neutral-800 bg-neutral-900 p-5 transition-all hover:border-orange-500/60"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-orange-500/20 bg-orange-500/15 text-orange-400 transition-colors group-hover:bg-orange-500 group-hover:text-neutral-950">
                        <CategoryIcon category={cat.key} className="h-5 w-5" />
                      </div>
                      <h3 className="text-base font-semibold text-white group-hover:text-orange-400">
                        {t(locale, cat.titleZh, cat.titleEn)}
                      </h3>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-neutral-500 transition-transform group-hover:translate-x-0.5 group-hover:text-orange-400" />
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-neutral-400">
                    {t(locale, cat.descriptionZh, cat.descriptionEn)}
                  </p>
                </div>
              </a>
            ))}
          </div>
        )}
      </section>

      {/* Section 5: Value Propositions */}
      <section className="border-t border-neutral-800 bg-black/60 py-14 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-orange-400 uppercase">
              {t(locale, "為何選擇卓越", "Why Excellent Office Furniture")}
            </p>
            <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              {t(locale, "商業級品質與貼心度尺服務", "Built for Commercial Reliability & Exact Fit")}
            </h2>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {VALUE_PROPOSITIONS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.titleEn}
                  className="rounded-lg border border-neutral-800 bg-neutral-900 p-6 shadow-2xs"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-md border border-orange-500/20 bg-orange-500/15 text-orange-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-white">
                    {t(locale, item.titleZh, item.titleEn)}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-neutral-400">
                    {t(locale, item.descZh, item.descEn)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 6: Frequently Asked Questions (SEO & GEO) */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-orange-400 uppercase">
            <HelpCircle className="h-3.5 w-3.5" />
            <span>{t(locale, "常見問題", "Frequently Asked Questions")}</span>
          </p>
          <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            {t(locale, "香港商業採購及送貨指南", "Hong Kong B2B Procurement & Delivery Guide")}
          </h2>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {HOME_FAQS.map((faq) => (
            <div
              key={faq.questionEn}
              className="rounded-lg border border-neutral-800 bg-neutral-900 p-5"
            >
              <h3 className="text-sm font-semibold text-white">
                {t(locale, faq.questionZh, faq.questionEn)}
              </h3>
              <p className="mt-2.5 text-xs leading-relaxed text-neutral-300">
                {t(locale, faq.answerZh, faq.answerEn)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 7: Bottom Contact, Showroom & Quotation CTA */}
      <section id="contact-showroom" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 rounded-2xl border border-orange-500/30 bg-gradient-to-br from-neutral-900 via-neutral-900 to-orange-950/35 p-6 text-white sm:p-8 lg:grid-cols-12 lg:items-center lg:gap-8 lg:p-10">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-wider text-orange-400 uppercase">
              {t(locale, "聯絡我們及索取報價", "Contact & Free Quotation")}
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              {t(
                locale,
                "正在籌劃香港新寫字樓或更換辦公家俬？",
                "Planning a New Office or Furniture Refresh in Hong Kong?",
              )}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-300">
              {t(
                locale,
                `歡迎遞交網上查詢，或致電 ${DEFAULT_COMPANY_PROFILE.phone} ／傳真 ${COMPANY_FAX} 與我們聯絡。我們提供上門度尺、物料色板及正式港幣報價單。`,
                `Submit an inquiry online, call ${DEFAULT_COMPANY_PROFILE.phone}, or fax ${COMPANY_FAX}. We provide on-site measurement, material swatches, and official HKD quotations.`,
              )}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="/contact"
                className="inline-flex items-center gap-2 rounded-md bg-orange-500 px-5 py-3 text-sm font-semibold text-neutral-950 transition-colors hover:bg-orange-400"
              >
                <span>{t(locale, "立即索取報價", "Request a Quote")}</span>
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href={`tel:${DEFAULT_COMPANY_PROFILE.phone.replace(/\s+/g, "")}`}
                className="inline-flex items-center gap-2 rounded-md border border-neutral-700 bg-black/70 px-5 py-3 text-sm font-medium text-white transition-colors hover:border-orange-500/50 hover:bg-neutral-900"
              >
                <Phone className="h-4 w-4 text-orange-400" />
                <span>{DEFAULT_COMPANY_PROFILE.phone}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-xl border border-neutral-800 bg-black/75 p-5 backdrop-blur-sm sm:p-6">
              <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
                <div>
                  <p className="text-xs font-medium tracking-wider text-orange-400 uppercase">
                    {t(locale, "觀塘陳列室及辦事處", "Kwun Tong Showroom & Office")}
                  </p>
                  <p className="mt-1 text-base font-semibold text-white">
                    {t(locale, "商業客戶專線", "B2B Trade Desk")}
                  </p>
                </div>
                <Building2 className="h-7 w-7 text-orange-400" />
              </div>

              <dl className="mt-4 space-y-3.5 text-sm">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" />
                  <div>
                    <dt className="font-medium text-neutral-100">
                      {t(locale, "主要產品系列", "Core Product Range")}
                    </dt>
                    <dd className="text-xs text-neutral-400">
                      {t(
                        locale,
                        "辦公屏風、模組工作檯、大班檯、人體工學椅及鋼製文件櫃",
                        "Partitions, Benching Workstations, Executive Desks, Chairs & Filing Cabinets",
                      )}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" />
                  <div>
                    <dt className="font-medium text-neutral-100">
                      {t(locale, "交貨及安裝安排", "Delivery & Installation")}
                    </dt>
                    <dd className="text-xs text-neutral-400">
                      {t(
                        locale,
                        "按產品款式、數量及訂造要求安排送貨及安裝，以正式報價單為準",
                        "Scheduled per order specs & custom sizing — confirmed on official quotation",
                      )}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" />
                  <div>
                    <dt className="font-medium text-neutral-100">
                      {t(locale, "陳列室地址", "Showroom Address")}
                    </dt>
                    <dd className="text-xs text-neutral-400">
                      {t(
                        locale,
                        "九龍觀塘偉業街221號美德工業大廈2樓F座229室",
                        DEFAULT_COMPANY_PROFILE.addressEn,
                      )}
                    </dd>
                  </div>
                </div>
              </dl>

              <div className="mt-5 grid grid-cols-2 gap-2.5">
                <a
                  href={`tel:${DEFAULT_COMPANY_PROFILE.phone.replace(/\s+/g, "")}`}
                  className="flex items-center justify-between rounded-lg border border-neutral-800 bg-neutral-900/90 px-3.5 py-2.5 transition-colors hover:border-orange-500/50"
                >
                  <span className="inline-flex items-center gap-1.5 text-xs text-neutral-300">
                    <Phone className="h-3.5 w-3.5 text-orange-400" />
                    <span>Tel</span>
                  </span>
                  <span className="text-xs font-semibold text-orange-400">
                    {DEFAULT_COMPANY_PROFILE.phone}
                  </span>
                </a>
                <div className="flex items-center justify-between rounded-lg border border-neutral-800 bg-neutral-900/90 px-3.5 py-2.5">
                  <span className="inline-flex items-center gap-1.5 text-xs text-neutral-300">
                    <Printer className="h-3.5 w-3.5 text-orange-400" />
                    <span>Fax</span>
                  </span>
                  <span className="text-xs font-semibold text-neutral-200">{COMPANY_FAX}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
