globalThis.process ??= {};
globalThis.process.env ??= {};
import { n as __exportAll } from "./rolldown-runtime_SJECZJSh.mjs";
import { b as createAstro, f as renderTemplate, r as renderComponent } from "./compiler_t9ZjuHk0.mjs";
import { t as createComponent } from "./global_BIXGu_CO.mjs";
import { a as X, d as createLucideIcon, i as t, n as $$PublicLayout, r as require_jsx_runtime, t as getServerLocale } from "./i18n-server_DObPSZ06.mjs";
import { n as ChevronLeft, t as ChevronRight } from "./chevron-right_DzYjbRIN.mjs";
import { t as Search } from "./search_ieRg97M5.mjs";
import { d as DEFAULT_COMPANY_PROFILE, r as buildBreadcrumbJsonLd } from "./seo_2j-0LyUa.mjs";
import { t as JsonLd } from "./JsonLd_Bcv3npJG.mjs";
import { t as ProductCard } from "./ProductCard_D9aSgxbR.mjs";
import { t as CategoryIcon } from "./CategoryIcon_D361osP_.mjs";
import { a as getProductCategories, o as getProducts } from "./api_CafInOpQ.mjs";
// ../../node_modules/.pnpm/lucide-react@1.91.0_@types+react@19.3.3_react@19.3.1/node_modules/lucide-react/dist/esm/icons/package-open.mjs
var __iconData = {
	name: "package-open",
	size: 24,
	node: [
		["path", {
			d: "M12 22v-9",
			key: "x3hkom"
		}],
		["path", {
			d: "M15.17 2.21a1.67 1.67 0 0 1 1.63 0L21 4.57a1.93 1.93 0 0 1 0 3.36L8.82 14.79a1.66 1.66 0 0 1-1.64 0L3 12.43a1.93 1.93 0 0 1 0-3.36z",
			key: "rbvs32"
		}],
		["path", {
			d: "M20 13v3.87a2.06 2.06 0 0 1-1.11 1.83l-6 3.08a1.93 1.93 0 0 1-1.78 0l-6-3.08A2.06 2.06 0 0 1 4 16.87V13",
			key: "1pmm1c"
		}],
		["path", {
			d: "M21 12.43a1.93 1.93 0 0 0 0-3.36L8.83 2.2a1.64 1.64 0 0 0-1.63 0L3 4.57a1.93 1.93 0 0 0 0 3.36l12.18 6.86a1.64 1.64 0 0 0 1.63 0z",
			key: "1wc3uk"
		}]
	]
};
__iconData.node;
var PackageOpen = createLucideIcon(__iconData);
// src/components/public/views/ProductsCatalogView.tsx
var import_jsx_runtime = require_jsx_runtime();
function buildProductsHref(params) {
	const search = new URLSearchParams();
	if (params.category) search.set("category", params.category);
	if (params.q) search.set("q", params.q);
	if (params.page && params.page > 1) search.set("page", String(params.page));
	const qs = search.toString();
	return qs ? `/products?${qs}` : "/products";
}
function ProductsCatalogView({ locale, category, q, page, pageSize, categories, productResult }) {
	const filterCategories = category && !categories.includes(category) ? [category, ...categories] : categories;
	const totalPages = Math.max(1, Math.ceil(productResult.total / pageSize));
	const hasFilters = Boolean(category || q);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(JsonLd, { data: buildBreadcrumbJsonLd([{
				name: "Home",
				path: "/"
			}, {
				name: "Products",
				path: "/products"
			}]) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "border-b border-neutral-800 pb-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold tracking-wider text-orange-400 uppercase",
						children: t(locale, "產品目錄", "Product Catalog")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 flex flex-col justify-between gap-4 lg:flex-row lg:items-end",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-3xl font-semibold tracking-tight text-white sm:text-4xl",
							children: t(locale, "商業辦公家俬系列", "Commercial Office Furniture")
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 max-w-2xl text-sm text-neutral-400",
							children: t(locale, "所有標準產品均以港幣（HKD）報價，可按寫字樓實際尺寸訂造及安排上門度尺。", `All standard items are quoted in HKD with custom sizing and site measurement available. ${DEFAULT_COMPANY_PROFILE.currencyNote}.`)
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							method: "GET",
							action: "/products",
							className: "flex w-full max-w-md items-center gap-2",
							children: [
								category && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "hidden",
									name: "category",
									value: category
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "search",
										name: "q",
										defaultValue: q ?? "",
										placeholder: t(locale, "搜尋產品名稱、SKU 或尺寸...", "Search name, SKU, or size..."),
										"aria-label": "Search products",
										className: "w-full rounded-md border border-neutral-700 bg-neutral-900 py-2.5 pr-3 pl-9 text-sm text-white placeholder:text-neutral-500 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/25 focus:outline-none"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									className: "shrink-0 rounded-md bg-orange-500 px-4 py-2.5 text-sm font-semibold text-neutral-950 transition-colors hover:bg-orange-400",
									children: t(locale, "搜尋", "Search")
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 flex flex-wrap items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: buildProductsHref({ q }),
								className: `rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${!category ? "border-orange-500 bg-orange-500 font-semibold text-neutral-950" : "border-neutral-800 bg-neutral-900 text-neutral-300 hover:border-orange-500/50 hover:text-orange-400"}`,
								children: t(locale, "全部類別", "All Categories")
							}),
							filterCategories.map((cat) => {
								const isActive = category === cat;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: buildProductsHref({
										category: cat,
										q
									}),
									className: `inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${isActive ? "border-orange-500 bg-orange-500 font-semibold text-neutral-950" : "border-neutral-800 bg-neutral-900 text-neutral-300 hover:border-orange-500/50 hover:text-orange-400"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CategoryIcon, {
										category: cat,
										className: "h-3.5 w-3.5 shrink-0"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: cat })]
								}, cat);
							}),
							hasFilters && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: "/products",
								className: "ml-auto inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium text-neutral-400 hover:bg-neutral-900 hover:text-orange-400",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(locale, "重設篩選", "Clear filters") })]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 flex items-center justify-between text-xs text-neutral-400",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: t(locale, `顯示 ${productResult.items.length} 項，共 ${productResult.total} 項產品`, `Showing ${productResult.items.length} of ${productResult.total} products`) }), totalPages > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Page ",
					page,
					" of ",
					totalPages
				] })]
			}),
			productResult.items.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
				children: productResult.items.map((product) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProductCard, {
					product,
					locale
				}, product.id))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-8 rounded-lg border border-dashed border-neutral-800 bg-neutral-900 px-6 py-14 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PackageOpen, { className: "mx-auto h-10 w-10 text-orange-400" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-3 text-lg font-semibold text-white",
						children: hasFilters ? t(locale, "找不到符合條件的產品", "No Matching Products Found") : t(locale, "產品目錄暫未有公開項目", "Catalog Currently Updating")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mx-auto mt-2 max-w-lg text-sm text-neutral-400",
						children: hasFilters ? t(locale, "請嘗試更改搜尋關鍵字或切換其他產品類別。", "Try adjusting your search keywords or selecting another category.") : t(locale, "我們可按您的寫字樓圖則及尺寸需求提供即時報價與目錄參考，歡迎聯絡我們索取報價。", "Contact our team with your floor plan or furniture specifications for an itemized HKD quotation.")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 flex flex-wrap justify-center gap-3",
						children: [hasFilters && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: "/products",
							className: "rounded-md border border-neutral-700 bg-neutral-950 px-4 py-2 text-sm font-medium text-neutral-200 hover:bg-neutral-800",
							children: t(locale, "顯示全部產品", "Reset Filters")
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: "/contact",
							className: "rounded-md bg-orange-500 px-4 py-2 text-sm font-semibold text-neutral-950 hover:bg-orange-400",
							children: t(locale, "索取客製報價", "Request Custom Quote")
						})]
					})
				]
			}),
			totalPages > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
				"aria-label": "Pagination",
				className: "mt-10 flex items-center justify-center gap-2",
				children: [
					page > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: buildProductsHref({
							category,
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
						href: buildProductsHref({
							category,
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
// src/pages/products/index.astro
var products_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Index,
	file: () => $$file,
	url: () => $$url
});
createAstro("https://astro.build");
var $$Index = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Index;
	const locale = getServerLocale(Astro.cookies);
	const category = Astro.url.searchParams.get("category")?.trim() || void 0;
	const q = Astro.url.searchParams.get("q")?.trim() || void 0;
	const rawPage = Number.parseInt(Astro.url.searchParams.get("page") ?? "1", 10);
	const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
	const pageSize = 12;
	const [categories, productResult] = await Promise.all([getProductCategories(), getProducts({
		category,
		q,
		page,
		pageSize
	})]);
	return renderTemplate`${renderComponent($$result, "PublicLayout", $$PublicLayout, {
		"locale": locale,
		"title": "產品目錄 / Products",
		"description": "Browse commercial office furniture in HKD: modular workstations, 40mm partitions, ergonomic seating, filing cabinets, and meeting tables in Hong Kong.",
		"canonicalPath": "/products",
		"ogTitle": "產品目錄 / Commercial Office Furniture | Excellent Office Furniture",
		"ogDescription": "Itemized HKD commercial office furniture catalog with specifications and custom sizing in Hong Kong."
	}, { "default": ($$result) => renderTemplate`${renderComponent($$result, "ProductsCatalogView", ProductsCatalogView, {
		"locale": locale,
		"category": category,
		"q": q,
		"page": page,
		"pageSize": pageSize,
		"categories": categories,
		"productResult": productResult
	})}` })}`;
}, "/src/pages/products/index.astro", void 0);
var $$file = "C:/Users/brian/Documents/excellent-furniture-platform/apps/web/src/pages/products/index.astro";
var $$url = "/products";
// \0virtual:astro:page:src/pages/products/index@_@astro
var page = () => products_exports;
export { page };
