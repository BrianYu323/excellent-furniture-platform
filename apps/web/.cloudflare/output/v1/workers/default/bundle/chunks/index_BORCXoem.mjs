globalThis.process ??= {};
globalThis.process.env ??= {};
import { n as __exportAll } from "./rolldown-runtime_SJECZJSh.mjs";
import { b as createAstro, f as renderTemplate, r as renderComponent } from "./compiler_t9ZjuHk0.mjs";
import { t as createComponent } from "./global_BIXGu_CO.mjs";
import { d as createLucideIcon, i as t, n as $$PublicLayout, r as require_jsx_runtime, s as Phone, t as getServerLocale, u as ArrowRight } from "./i18n-server_DObPSZ06.mjs";
import { t as BuildingComplex } from "./building-complex_qnwyy9KU.mjs";
import { n as CircleCheck, t as ShieldCheck } from "./shield-check_Cq92FmA7.mjs";
import { t as Compass } from "./compass_DQeAaudH.mjs";
import { t as Ruler } from "./ruler_wE01Xd9k.mjs";
import { a as buildFaqJsonLd, c as buildWebSiteJsonLd, d as DEFAULT_COMPANY_PROFILE, n as HOME_FAQS, o as buildOrganizationJsonLd } from "./seo_2j-0LyUa.mjs";
import { t as JsonLd } from "./JsonLd_Bcv3npJG.mjs";
import { t as ProductCard } from "./ProductCard_D9aSgxbR.mjs";
import { t as CaseCard } from "./CaseCard__aymgio2.mjs";
import { t as CategoryIcon } from "./CategoryIcon_D361osP_.mjs";
import { a as getProductCategories, n as getCases, o as getProducts } from "./api_CafInOpQ.mjs";
// ../../node_modules/.pnpm/lucide-react@1.91.0_@types+react@19.3.3_react@19.3.1/node_modules/lucide-react/dist/esm/icons/award.mjs
var __iconData$2 = {
	name: "award",
	size: 24,
	node: [["path", {
		d: "m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526",
		key: "1yiouv"
	}], ["circle", {
		cx: "12",
		cy: "8",
		r: "6",
		key: "1vp47v"
	}]]
};
__iconData$2.node;
var Award = createLucideIcon(__iconData$2);
// ../../node_modules/.pnpm/lucide-react@1.91.0_@types+react@19.3.3_react@19.3.1/node_modules/lucide-react/dist/esm/icons/circle-question-mark.mjs
var __iconData$1 = {
	name: "circle-question-mark",
	size: 24,
	node: [
		["circle", {
			cx: "12",
			cy: "12",
			r: "10",
			key: "1mglay"
		}],
		["path", {
			d: "M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5",
			key: "1k8m61"
		}],
		["path", {
			d: "M12 17h.01",
			key: "p32p05"
		}]
	],
	aliases: ["help-circle", "circle-help"]
};
__iconData$1.node;
var CircleQuestionMark = createLucideIcon(__iconData$1);
// ../../node_modules/.pnpm/lucide-react@1.91.0_@types+react@19.3.3_react@19.3.1/node_modules/lucide-react/dist/esm/icons/truck.mjs
var __iconData = {
	name: "truck",
	size: 24,
	node: [
		["path", {
			d: "M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2",
			key: "wrbu53"
		}],
		["path", {
			d: "M15 18H9",
			key: "1lyqi6"
		}],
		["path", {
			d: "M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14",
			key: "lysw3i"
		}],
		["circle", {
			cx: "17",
			cy: "18",
			r: "2",
			key: "332jqn"
		}],
		["circle", {
			cx: "7",
			cy: "18",
			r: "2",
			key: "19iecd"
		}]
	]
};
__iconData.node;
var Truck = createLucideIcon(__iconData);
// src/components/public/views/HomeView.tsx
var import_jsx_runtime = require_jsx_runtime();
var FALLBACK_CATEGORIES = [
	{
		key: "Workstations",
		titleEn: "Modular Workstations",
		titleZh: "組合辦公檯組",
		descriptionZh: "模組化對向工作檯島、走線槽辦公檯及主管 L 型檯組。",
		descriptionEn: "Benching systems, cable-managed desks, and L-shaped team clusters."
	},
	{
		key: "Partitions",
		titleEn: "Office Partitions",
		titleZh: "間牆及屏風系統",
		descriptionZh: "40mm/60mm 吸音布面、鋁框及清/磨砂玻璃辦公屏風間隔。",
		descriptionEn: "Acoustic fabric, aluminium-framed, and tempered glass desk dividers."
	},
	{
		key: "Seating",
		titleEn: "Ergonomic Seating",
		titleZh: "人體工學辦公椅",
		descriptionZh: "透氣網背職員椅、真皮大班椅及商務會議室座椅。",
		descriptionEn: "Task chairs, executive leather seating, and conference room chairs."
	},
	{
		key: "Storage",
		titleEn: "Steel & Timber Storage",
		titleZh: "鋼製及木製文件櫃",
		descriptionZh: "三桶活動矮櫃、橫式文件櫃、捲門鋼櫃及員工儲物櫃。",
		descriptionEn: "Mobile pedestals, lateral filing cabinets, and full-height lockers."
	},
	{
		key: "Conference",
		titleEn: "Conference & Meeting",
		titleZh: "會議檯及培訓設施",
		descriptionZh: "內置電源出線盒董事會議檯及摺疊移動培訓檯。",
		descriptionEn: "Boardroom tables with integrated power boxes and folding training tables."
	},
	{
		key: "Fit-Out",
		titleEn: "Turnkey Office Fit-Out",
		titleZh: "寫字樓工程及翻新",
		descriptionZh: "上門度尺、平面圖空間規劃、訂造木工及專業安裝。",
		descriptionEn: "Site measurement, CAD space planning, custom carpentry, and installation."
	}
];
var VALUE_PROPOSITIONS = [
	{
		icon: Award,
		titleZh: "三十年以上香港經驗",
		titleEn: "30+ Years Serving Hong Kong",
		descZh: "服務港九新界商業寫字樓、大專院校、機構及中小企業，品質可靠。",
		descEn: "Trusted by commercial offices, schools, NGOs, and SMEs across Kowloon, Hong Kong Island, and the New Territories."
	},
	{
		icon: Ruler,
		titleZh: "免費上門度尺規劃",
		titleEn: "On-Site Measurement & Layout",
		descZh: "按實際寫字樓平面尺寸與工作位配置建議，盡用每吋商業空間。",
		descEn: "Tailored dimensions and workstation spacing plans designed to maximize floor efficiency and workflow."
	},
	{
		icon: Truck,
		titleZh: "準時送貨及專業安裝",
		titleEn: "Reliable Delivery & Installation",
		descZh: "按項目進度及產品規格靈活安排交貨期，由經驗師傅團隊準時送貨及現場安裝。",
		descEn: "Flexible delivery scheduling tailored to product specifications and project timelines, installed on-site by our experienced team."
	},
	{
		icon: ShieldCheck,
		titleZh: "清晰港幣報價制度",
		titleEn: "Transparent HKD Quotations",
		descZh: "發出列明型號、尺寸及條款的正式 SQ 港幣報價單，專人跟進。",
		descEn: "Itemized official SQ quotations with locked specifications, clear terms, and dedicated sales follow-up."
	}
];
function HomeView({ locale, categories, featuredProducts, featuredCases }) {
	const hasLiveCategories = categories.length > 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(JsonLd, { data: buildOrganizationJsonLd() }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(JsonLd, { data: buildWebSiteJsonLd() }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(JsonLd, { data: buildFaqJsonLd() }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "relative overflow-hidden border-b border-neutral-800 bg-black text-white",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					"aria-hidden": "true",
					className: "pointer-events-none absolute inset-0 opacity-30",
					style: {
						backgroundImage: "linear-gradient(to right, rgba(249,115,22,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(249,115,22,0.12) 1px, transparent 1px)",
						backgroundSize: "48px 48px"
					}
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					"aria-hidden": "true",
					className: "pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-orange-500/10 blur-3xl"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-12 lg:items-center lg:px-8 lg:py-24",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "lg:col-span-7",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-3.5 py-1 text-xs font-medium text-orange-300",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Compass, { className: "h-3.5 w-3.5 text-orange-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(locale, "香港商業辦公家俬工程 · Est. Hong Kong", "Commercial Office Furniture · Est. Hong Kong") })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "mt-5 text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl lg:leading-[1.15]",
								children: t(locale, "香港商業辦公家俬及一站式寫字樓工程專家", "Architectural Office Furniture & Turnkey Fit-Out for Hong Kong Workspaces")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-lg font-medium text-orange-400 sm:text-xl",
								children: t(locale, "卓越辦公家俬有限公司 — 寫字樓屏風、工作檯組、辦公椅及一站式裝修工程", "Excellent Office Furniture Limited — Partitions, Workstations, Seating & Turnkey Fit-Out")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-4 max-w-2xl text-sm leading-relaxed text-neutral-300 sm:text-base",
								children: t(locale, "立足香港超過三十年，卓越辦公家俬有限公司為寫字樓、學校及機構提供耐用工作檯組、40mm/60mm 隔音屏風、人體工學座椅、鋼製文件櫃及度身訂造工程方案。", `With over 30 years of B2B craftsmanship in Hong Kong, ${DEFAULT_COMPANY_PROFILE.nameLegalEn} supplies durable workstations, acoustic partitions, ergonomic seating, steel filing systems, and complete office fit-out solutions tailored to your floor plan and budget.`)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-8 flex flex-wrap items-center gap-3.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: "/contact",
									className: "inline-flex items-center gap-2 rounded-md bg-orange-500 px-5 py-3 text-sm font-semibold text-neutral-950 shadow-sm transition-colors hover:bg-orange-400",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(locale, "索取報價", "Request a Quote") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: "/products",
									className: "inline-flex items-center gap-2 rounded-md border border-neutral-700 bg-neutral-900 px-5 py-3 text-sm font-medium text-neutral-100 transition-colors hover:border-orange-500/50 hover:bg-neutral-800",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(locale, "瀏覽產品目錄", "Browse Catalog") })
								})]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "lg:col-span-5",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-neutral-800 bg-neutral-900/90 p-6 backdrop-blur-sm sm:p-7",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between border-b border-neutral-800 pb-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-medium tracking-wider text-orange-400 uppercase",
										children: t(locale, "觀塘陳列室及辦事處", "Kwun Tong Showroom & Office")
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-base font-semibold text-white",
										children: t(locale, "商業客戶專線", "B2B Trade Desk")
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BuildingComplex, { className: "h-7 w-7 text-orange-400" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
									className: "mt-5 space-y-4 text-sm",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-start gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "mt-0.5 h-4 w-4 shrink-0 text-orange-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
												className: "font-medium text-neutral-100",
												children: t(locale, "主要產品系列", "Core Product Range")
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
												className: "text-xs text-neutral-400",
												children: t(locale, "辦公屏風、模組工作檯、大班檯、人體工學椅及鋼製文件櫃", "Partitions, Benching Workstations, Executive Desks, Chairs & Filing Cabinets")
											})] })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-start gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "mt-0.5 h-4 w-4 shrink-0 text-orange-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
												className: "font-medium text-neutral-100",
												children: t(locale, "交貨及安裝安排", "Delivery & Installation")
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
												className: "text-xs text-neutral-400",
												children: t(locale, "按產品款式、數量及訂造要求安排送貨及安裝，以正式報價單為準", "Scheduled per order specs & custom sizing — confirmed on official quotation")
											})] })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-start gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "mt-0.5 h-4 w-4 shrink-0 text-orange-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
												className: "font-medium text-neutral-100",
												children: t(locale, "陳列室地址", "Showroom Address")
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
												className: "text-xs text-neutral-400",
												children: t(locale, "九龍觀塘偉業街221號美德工業大廈2樓F座229室", DEFAULT_COMPANY_PROFILE.addressEn)
											})] })]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-6 flex items-center justify-between rounded-lg border border-neutral-800 bg-black/70 px-4 py-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "h-4 w-4 text-orange-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs text-neutral-300",
											children: t(locale, "直接查詢熱線", "Direct Inquiry Line")
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: `tel:${DEFAULT_COMPANY_PROFILE.phone.replace(/\s+/g, "")}`,
										className: "text-sm font-semibold text-orange-400 hover:underline",
										children: DEFAULT_COMPANY_PROFILE.phone
									})]
								})
							]
						})
					})]
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-18",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col justify-between gap-4 sm:flex-row sm:items-end",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold tracking-wider text-orange-400 uppercase",
					children: t(locale, "產品類別", "Product Categories")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-1.5 text-2xl font-semibold tracking-tight text-white sm:text-3xl",
					children: t(locale, "核心辦公家俬系統", "Core Office Furniture Systems")
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					href: "/products",
					className: "inline-flex items-center gap-1.5 text-sm font-medium text-orange-400 hover:text-orange-300",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(locale, "查看全部產品", "View All Products") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
				})]
			}), hasLiveCategories ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
				children: categories.map((category) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					href: `/products?category=${encodeURIComponent(category)}`,
					className: "group flex items-center justify-between rounded-lg border border-neutral-800 bg-neutral-900 p-5 transition-all hover:border-orange-500/60 hover:bg-neutral-900/90",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-orange-500/20 bg-orange-500/15 text-orange-400 transition-colors group-hover:bg-orange-500 group-hover:text-neutral-950",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CategoryIcon, {
								category,
								className: "h-5 w-5"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-base font-semibold text-white group-hover:text-orange-400",
							children: category
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-neutral-400",
							children: t(locale, "瀏覽此類別產品", "Browse category")
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4 text-neutral-500 transition-transform group-hover:translate-x-0.5 group-hover:text-orange-400" })]
				}, category))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
				children: FALLBACK_CATEGORIES.map((cat) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: `/products?q=${encodeURIComponent(cat.key)}`,
					className: "group flex flex-col justify-between rounded-lg border border-neutral-800 bg-neutral-900 p-5 transition-all hover:border-orange-500/60",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-orange-500/20 bg-orange-500/15 text-orange-400 transition-colors group-hover:bg-orange-500 group-hover:text-neutral-950",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CategoryIcon, {
									category: cat.key,
									className: "h-5 w-5"
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-base font-semibold text-white group-hover:text-orange-400",
								children: t(locale, cat.titleZh, cat.titleEn)
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4 shrink-0 text-neutral-500 transition-transform group-hover:translate-x-0.5 group-hover:text-orange-400" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-xs leading-relaxed text-neutral-400",
						children: t(locale, cat.descriptionZh, cat.descriptionEn)
					})] })
				}, cat.key))
			})]
		}),
		featuredProducts.items.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "border-y border-neutral-800 bg-neutral-900/40 py-14 lg:py-18",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col justify-between gap-4 sm:flex-row sm:items-end",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold tracking-wider text-orange-400 uppercase",
						children: t(locale, "精選產品", "Featured Specifications")
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-1.5 text-2xl font-semibold tracking-tight text-white sm:text-3xl",
						children: t(locale, "熱門商業辦公家俬系列", "Ready-to-Quote Commercial Range")
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: "/products",
						className: "inline-flex items-center gap-1.5 text-sm font-medium text-orange-400 hover:text-orange-300",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(locale, "瀏覽全部目錄", "Full Catalog") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4",
					children: featuredProducts.items.map((product) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProductCard, {
						product,
						locale
					}, product.id))
				})]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-18",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col justify-between gap-4 sm:flex-row sm:items-end",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold tracking-wider text-orange-400 uppercase",
					children: t(locale, "項目實績", "Featured Projects")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-1.5 text-2xl font-semibold tracking-tight text-white sm:text-3xl",
					children: t(locale, "香港寫字樓完工工程案例", "Completed Hong Kong Office Installations")
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					href: "/cases",
					className: "inline-flex items-center gap-1.5 text-sm font-medium text-orange-400 hover:text-orange-300",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(locale, "查看所有項目", "All Case Studies") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
				})]
			}), featuredCases.items.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-8 grid gap-6 md:grid-cols-3",
				children: featuredCases.items.map((caseItem) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CaseCard, {
					caseItem,
					locale
				}, caseItem.id))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-8 rounded-lg border border-dashed border-neutral-800 bg-neutral-900 p-8 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BuildingComplex, { className: "mx-auto h-9 w-9 text-orange-400" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "mt-3 text-base font-semibold text-white",
						children: t(locale, "過往寫字樓工程案例準備中", "Project Portfolio Updating")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mx-auto mt-1.5 max-w-xl text-sm text-neutral-400",
						children: t(locale, "我們正在整理最新香港寫字樓實景照片及參考資料，歡迎聯絡我們索取報價或預約參觀。", "Our published project showcase is currently being updated. Contact our team to request reference photos, material samples, or a site visit in Hong Kong.")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: "/contact",
						className: "mt-5 inline-flex items-center gap-1.5 rounded-md bg-orange-500 px-4 py-2 text-sm font-semibold text-neutral-950 hover:bg-orange-400",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(locale, "聯絡我們預約查詢", "Request Portfolio & Quote") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
					})
				]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "border-t border-neutral-800 bg-black/60 py-14 lg:py-18",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "max-w-2xl",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold tracking-wider text-orange-400 uppercase",
						children: t(locale, "為何選擇卓越", "Why Excellent Office Furniture")
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-1.5 text-2xl font-semibold tracking-tight text-white sm:text-3xl",
						children: t(locale, "商業級品質與貼心度尺服務", "Built for Commercial Reliability & Exact Fit")
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4",
					children: VALUE_PROPOSITIONS.map((item) => {
						const Icon = item.icon;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-lg border border-neutral-800 bg-neutral-900 p-6 shadow-2xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex h-10 w-10 items-center justify-center rounded-md border border-orange-500/20 bg-orange-500/15 text-orange-400",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-5 w-5" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "mt-4 text-base font-semibold text-white",
									children: t(locale, item.titleZh, item.titleEn)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-xs leading-relaxed text-neutral-400",
									children: t(locale, item.descZh, item.descEn)
								})
							]
						}, item.titleEn);
					})
				})]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-w-2xl",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-orange-400 uppercase",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleQuestionMark, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(locale, "常見問題", "Frequently Asked Questions") })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-1.5 text-2xl font-semibold tracking-tight text-white sm:text-3xl",
					children: t(locale, "香港商業採購及送貨指南", "Hong Kong B2B Procurement & Delivery Guide")
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-8 grid gap-4 md:grid-cols-2",
				children: HOME_FAQS.map((faq) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-lg border border-neutral-800 bg-neutral-900 p-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-sm font-semibold text-white",
						children: t(locale, faq.questionZh, faq.questionEn)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2.5 text-xs leading-relaxed text-neutral-300",
						children: t(locale, faq.answerZh, faq.answerEn)
					})]
				}, faq.questionEn))
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col items-start justify-between gap-6 rounded-xl border border-orange-500/30 bg-gradient-to-r from-neutral-900 via-neutral-900 to-orange-950/40 px-6 py-10 text-white sm:px-10 lg:flex-row lg:items-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "max-w-2xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold tracking-wider text-orange-400 uppercase",
							children: t(locale, "免費報價及空間建議", "Free Quotation & Consultation")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-2 text-2xl font-semibold tracking-tight sm:text-3xl",
							children: t(locale, "正在籌劃香港新寫字樓或更換辦公家俬？", "Planning a New Office or Furniture Refresh in Hong Kong?")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-neutral-300",
							children: t(locale, `歡迎遞交查詢或致電 ${DEFAULT_COMPANY_PROFILE.phone} 與我們聯絡。我們提供上門度尺、物料色板及正式港幣報價單。`, `Submit an inquiry online or call ${DEFAULT_COMPANY_PROFILE.phone}. We provide on-site measurement, material swatches, and official HKD quotations.`)
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: "/contact",
						className: "inline-flex items-center gap-2 rounded-md bg-orange-500 px-5 py-3 text-sm font-semibold text-neutral-950 transition-colors hover:bg-orange-400",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(locale, "立即索取報價", "Request a Quote") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: `tel:${DEFAULT_COMPANY_PROFILE.phone.replace(/\s+/g, "")}`,
						className: "inline-flex items-center gap-2 rounded-md border border-neutral-700 bg-black/70 px-5 py-3 text-sm font-medium text-white transition-colors hover:border-orange-500/50 hover:bg-neutral-900",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "h-4 w-4 text-orange-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: DEFAULT_COMPANY_PROFILE.phone })]
					})]
				})]
			})
		})
	] });
}
// src/pages/index.astro
var pages_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Index,
	file: () => $$file,
	url: () => ""
});
createAstro("https://astro.build");
var $$Index = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Index;
	const locale = getServerLocale(Astro.cookies);
	const [categories, featuredProducts, featuredCases] = await Promise.all([
		getProductCategories(),
		getProducts({
			page: 1,
			pageSize: 4
		}),
		getCases({
			page: 1,
			pageSize: 3
		})
	]);
	return renderTemplate`${renderComponent($$result, "PublicLayout", $$PublicLayout, {
		"locale": locale,
		"title": "香港商業辦公家俬及寫字樓工程",
		"description": "Over 30 years supplying Hong Kong offices with 40mm partitions, modular workstations, ergonomic seating, filing storage, and turnkey fit-out. Showroom in Kwun Tong (Tel: 2545 0405).",
		"canonicalPath": "/",
		"ogTitle": "Excellent Office Furniture Limited | 卓越辦公家俬有限公司",
		"ogDescription": "Hong Kong B2B commercial office furniture supplier in Kwun Tong: modular workstations, partitions, ergonomic seating, and turnkey fit-out."
	}, { "default": ($$result) => renderTemplate`${renderComponent($$result, "HomeView", HomeView, {
		"locale": locale,
		"categories": categories,
		"featuredProducts": featuredProducts,
		"featuredCases": featuredCases
	})}` })}`;
}, "/src/pages/index.astro", void 0);
var $$file = "C:/Users/brian/Documents/excellent-furniture-platform/apps/web/src/pages/index.astro";
// \0virtual:astro:page:src/pages/index@_@astro
var page = () => pages_exports;
export { page };
