globalThis.process ??= {};
globalThis.process.env ??= {};
import { n as __exportAll } from "./rolldown-runtime_SJECZJSh.mjs";
import { b as createAstro, f as renderTemplate, r as renderComponent } from "./compiler_t9ZjuHk0.mjs";
import { t as createComponent } from "./global_BIXGu_CO.mjs";
import { a as X, i as t, n as $$PublicLayout, r as require_jsx_runtime, t as getServerLocale } from "./i18n-server_DObPSZ06.mjs";
import { t as BuildingComplex } from "./building-complex_qnwyy9KU.mjs";
import { n as ChevronLeft, t as ChevronRight } from "./chevron-right_DzYjbRIN.mjs";
import { t as Search } from "./search_ieRg97M5.mjs";
import { r as buildBreadcrumbJsonLd } from "./seo_2j-0LyUa.mjs";
import { t as JsonLd } from "./JsonLd_Bcv3npJG.mjs";
import { t as CaseCard } from "./CaseCard__aymgio2.mjs";
import { n as getCases } from "./api_CafInOpQ.mjs";
// src/components/public/views/CasesListView.tsx
var import_jsx_runtime = require_jsx_runtime();
function buildCasesHref(params) {
	const search = new URLSearchParams();
	if (params.q) search.set("q", params.q);
	if (params.page && params.page > 1) search.set("page", String(params.page));
	const qs = search.toString();
	return qs ? `/cases?${qs}` : "/cases";
}
function CasesListView({ locale, q, page, pageSize, caseResult }) {
	const totalPages = Math.max(1, Math.ceil(caseResult.total / pageSize));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(JsonLd, { data: buildBreadcrumbJsonLd([{
				name: "Home",
				path: "/"
			}, {
				name: "Projects",
				path: "/cases"
			}]) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "border-b border-neutral-800 pb-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold tracking-wider text-orange-400 uppercase",
						children: t(locale, "項目案例", "Case Studies")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 flex flex-col justify-between gap-4 lg:flex-row lg:items-end",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-3xl font-semibold tracking-tight text-white sm:text-4xl",
							children: t(locale, "香港寫字樓完工工程案例", "Completed Office Projects")
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 max-w-2xl text-sm text-neutral-400",
							children: t(locale, "過往香港商業寫字樓、機構及學校的辦公家俬配置與工程實績，展示實際場地規劃及配套產品。", "Showcasing commercial office installations across Hong Kong Island, Kowloon, and the New Territories.")
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							method: "GET",
							action: "/cases",
							className: "flex w-full max-w-md items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "search",
									name: "q",
									defaultValue: q ?? "",
									placeholder: t(locale, "搜尋客戶、地區或項目名稱...", "Search client, district, or title..."),
									"aria-label": "Search case studies",
									className: "w-full rounded-md border border-neutral-700 bg-neutral-900 py-2.5 pr-3 pl-9 text-sm text-white placeholder:text-neutral-500 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/25 focus:outline-none"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: "shrink-0 rounded-md bg-orange-500 px-4 py-2.5 text-sm font-semibold text-neutral-950 transition-colors hover:bg-orange-400",
								children: t(locale, "搜尋", "Search")
							})]
						})]
					}),
					q && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-xs text-neutral-400",
							children: [
								t(locale, "搜尋關鍵字：", "Query: "),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-white",
									children: q
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: "/cases",
							className: "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium text-neutral-400 hover:bg-neutral-900 hover:text-orange-400",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(locale, "清除", "Clear") })]
						})]
					})
				]
			}),
			caseResult.items.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3",
				children: caseResult.items.map((caseItem) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CaseCard, {
					caseItem,
					locale
				}, caseItem.id))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-8 rounded-lg border border-dashed border-neutral-800 bg-neutral-900 px-6 py-14 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BuildingComplex, { className: "mx-auto h-10 w-10 text-orange-400" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-3 text-lg font-semibold text-white",
						children: q ? t(locale, "找不到符合條件的項目案例", "No Matching Projects Found") : t(locale, "項目案例庫更新中", "Case Studies Updating")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mx-auto mt-2 max-w-lg text-sm text-neutral-400",
						children: q ? t(locale, "請嘗試使用其他關鍵字搜尋或瀏覽全部案例。", "Try another keyword or clear your search filter.") : t(locale, "我們擁有多項香港寫字樓實景參考資料，歡迎聯絡我們的營業團隊查詢相關案例及預約度尺。", "Contact our team for Hong Kong office project references and site measurement appointments.")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 flex flex-wrap justify-center gap-3",
						children: [q && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: "/cases",
							className: "rounded-md border border-neutral-700 bg-neutral-950 px-4 py-2 text-sm font-medium text-neutral-200 hover:bg-neutral-800",
							children: t(locale, "顯示全部項目", "Show All")
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: "/contact",
							className: "rounded-md bg-orange-500 px-4 py-2 text-sm font-semibold text-neutral-950 hover:bg-orange-400",
							children: t(locale, "預約諮詢及索取參考", "Contact Us")
						})]
					})
				]
			}),
			totalPages > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
				"aria-label": "Pagination",
				className: "mt-10 flex items-center justify-center gap-2",
				children: [
					page > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: buildCasesHref({
							q,
							page: page - 1
						}),
						className: "inline-flex items-center gap-1 rounded-md border border-neutral-800 bg-neutral-900 px-3.5 py-2 text-sm font-medium text-neutral-200 hover:border-orange-500/50 hover:bg-neutral-800",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(locale, "上一頁", "Prev") })]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "inline-flex items-center gap-1 rounded-md border border-neutral-800 bg-neutral-950 px-3.5 py-2 text-sm font-medium text-neutral-600",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(locale, "上一頁", "Prev") })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "px-3 text-sm font-medium text-neutral-300",
						children: [
							page,
							" / ",
							totalPages
						]
					}),
					page < totalPages ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: buildCasesHref({
							q,
							page: page + 1
						}),
						className: "inline-flex items-center gap-1 rounded-md border border-neutral-800 bg-neutral-900 px-3.5 py-2 text-sm font-medium text-neutral-200 hover:border-orange-500/50 hover:bg-neutral-800",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(locale, "下一頁", "Next") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-4 w-4" })]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "inline-flex items-center gap-1 rounded-md border border-neutral-800 bg-neutral-950 px-3.5 py-2 text-sm font-medium text-neutral-600",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(locale, "下一頁", "Next") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-4 w-4" })]
					})
				]
			})
		]
	});
}
// src/pages/cases/index.astro
var cases_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Index,
	file: () => $$file,
	url: () => $$url
});
createAstro("https://astro.build");
var $$Index = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Index;
	const locale = getServerLocale(Astro.cookies);
	const q = Astro.url.searchParams.get("q")?.trim() || void 0;
	const rawPage = Number.parseInt(Astro.url.searchParams.get("page") ?? "1", 10);
	const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
	const pageSize = 12;
	const caseResult = await getCases({
		q,
		page,
		pageSize
	});
	return renderTemplate`${renderComponent($$result, "PublicLayout", $$PublicLayout, {
		"locale": locale,
		"title": "項目案例 / Projects",
		"description": "Explore completed commercial office furniture installations and turnkey fit-out case studies across Hong Kong.",
		"canonicalPath": "/cases",
		"ogTitle": "項目案例 / Completed Hong Kong Office Projects",
		"ogDescription": "Real commercial office workstation, partition, and boardroom installations in Hong Kong."
	}, { "default": ($$result) => renderTemplate`${renderComponent($$result, "CasesListView", CasesListView, {
		"locale": locale,
		"q": q,
		"page": page,
		"pageSize": pageSize,
		"caseResult": caseResult
	})}` })}`;
}, "/src/pages/cases/index.astro", void 0);
var $$file = "C:/Users/brian/Documents/excellent-furniture-platform/apps/web/src/pages/cases/index.astro";
var $$url = "/cases";
// \0virtual:astro:page:src/pages/cases/index@_@astro
var page = () => cases_exports;
export { page };
