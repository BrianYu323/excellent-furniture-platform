globalThis.process ??= {};
globalThis.process.env ??= {};
import { n as __exportAll } from "./rolldown-runtime_SJECZJSh.mjs";
import { b as createAstro, f as renderTemplate, r as renderComponent } from "./compiler_t9ZjuHk0.mjs";
import { t as createComponent } from "./global_BIXGu_CO.mjs";
import { c as MapPin, i as t, n as $$PublicLayout, r as require_jsx_runtime, t as getServerLocale, u as ArrowRight } from "./i18n-server_DObPSZ06.mjs";
import { t as ArrowLeft } from "./arrow-left_nNZoRoqq.mjs";
import { t as Building } from "./building_DlGnJ0up.mjs";
import { f as formatHkdFromCents, i as buildCaseStudyJsonLd, r as buildBreadcrumbJsonLd } from "./seo_2j-0LyUa.mjs";
import { t as JsonLd } from "./JsonLd_Bcv3npJG.mjs";
import { t as ArchitecturalPlaceholder } from "./ArchitecturalPlaceholder_Bv_WPPns.mjs";
import { t as getCase } from "./api_CafInOpQ.mjs";
// src/components/public/views/CaseDetailView.tsx
var import_jsx_runtime = require_jsx_runtime();
function CaseDetailView({ locale, caseItem }) {
	const primaryTitle = locale === "zh" ? caseItem.titleZh || caseItem.titleEn : caseItem.titleEn;
	const secondaryTitle = locale === "zh" ? caseItem.titleZh ? caseItem.titleEn : null : caseItem.titleZh;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(JsonLd, { data: buildCaseStudyJsonLd(caseItem) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(JsonLd, { data: buildBreadcrumbJsonLd([
				{
					name: "Home",
					path: "/"
				},
				{
					name: "Projects",
					path: "/cases"
				},
				{
					name: caseItem.titleEn,
					path: `/cases/${encodeURIComponent(caseItem.slug)}`
				}
			]) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
				"aria-label": "Breadcrumb",
				className: "mb-6 flex flex-wrap items-center gap-2 text-xs text-neutral-400",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/",
						className: "hover:text-orange-400",
						children: t(locale, "首頁", "Home")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "/" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/cases",
						className: "hover:text-orange-400",
						children: t(locale, "項目案例", "Projects")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "/" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "truncate font-medium text-neutral-200",
						children: primaryTitle
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "border-b border-neutral-800 pb-8",
				children: [
					caseItem.tags.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mb-3 flex flex-wrap gap-2",
						children: caseItem.tags.map((tag) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded border border-orange-500/20 bg-orange-500/15 px-2.5 py-1 text-xs font-semibold text-orange-400",
							children: tag
						}, tag))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-3xl font-semibold tracking-tight text-white sm:text-4xl",
						children: primaryTitle
					}),
					secondaryTitle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-lg font-medium text-neutral-400",
						children: secondaryTitle
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-5 flex flex-wrap gap-6 text-sm text-neutral-400",
						children: [caseItem.clientName && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building, { className: "h-4 w-4 text-orange-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-neutral-500",
								children: t(locale, "客戶：", "Client: ")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "font-medium text-white",
								children: caseItem.clientName
							})] })]
						}), caseItem.location && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-4 w-4 text-orange-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-neutral-500",
								children: t(locale, "地點：", "Location: ")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "font-medium text-white",
								children: caseItem.location
							})] })]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-8 grid gap-10 lg:grid-cols-12",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-xs font-semibold tracking-wider text-orange-400 uppercase",
							children: t(locale, "項目概覽", "Project Summary")
						}),
						(caseItem.summaryEn || caseItem.summaryZh) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-4 space-y-4 text-sm leading-relaxed text-neutral-300",
							children: locale === "zh" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [caseItem.summaryZh && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "whitespace-pre-line",
								children: caseItem.summaryZh
							}), caseItem.summaryEn && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: `whitespace-pre-line ${caseItem.summaryZh ? "border-t border-neutral-800 pt-4 text-neutral-400" : "text-neutral-300"}`,
								children: caseItem.summaryEn
							})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [caseItem.summaryEn && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "whitespace-pre-line",
								children: caseItem.summaryEn
							}), caseItem.summaryZh && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: `whitespace-pre-line ${caseItem.summaryEn ? "border-t border-neutral-800 pt-4 text-neutral-400" : "text-neutral-300"}`,
								children: caseItem.summaryZh
							})] })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-8 rounded-lg border border-neutral-800 bg-neutral-900 p-5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-sm font-semibold text-white",
									children: t(locale, "正在籌劃類似的寫字樓項目？", "Planning a similar workspace?")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1.5 text-xs leading-relaxed text-neutral-400",
									children: t(locale, "歡迎向我們的觀塘團隊提供寫字樓平面圖或預計工作位數量，我們將為您準備正式港幣報價單。", "Share your floor plan or headcount with our Kwun Tong team for an itemized HKD quotation.")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: `/contact?project=${encodeURIComponent(caseItem.titleEn)}`,
									className: "mt-4 inline-flex items-center gap-2 rounded-md bg-orange-500 px-4 py-2.5 text-xs font-semibold text-neutral-950 transition-colors hover:bg-orange-400",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(locale, "索取類似工程報價", "Request Project Quote") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-3.5 w-3.5" })]
								})
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "lg:col-span-7",
					children: caseItem.imageUrls.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-4 sm:grid-cols-2",
						children: caseItem.imageUrls.map((url, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: `overflow-hidden rounded-lg border border-neutral-800 bg-neutral-900 ${idx === 0 ? "aspect-[16/10] sm:col-span-2" : "aspect-[4/3]"}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: url,
								alt: `${primaryTitle} photo ${idx + 1}`,
								className: "h-full w-full object-cover"
							})
						}, `${url}-${idx}`))
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "aspect-[16/10] overflow-hidden rounded-lg border border-neutral-800",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArchitecturalPlaceholder, { variant: "project" })
					})
				})]
			}),
			caseItem.products.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-14 border-t border-neutral-800 pt-10",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-xs font-semibold tracking-wider text-orange-400 uppercase",
						children: t(locale, "項目採用家俬", "Featured Furniture Installed")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "mt-1 text-2xl font-semibold text-white",
						children: t(locale, "關聯產品目錄", "Linked Catalog Products")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4",
						children: caseItem.products.map((product) => {
							const coverUrl = product.imageUrls[0] ?? null;
							const pTitle = locale === "zh" ? product.titleZh || product.titleEn : product.titleEn;
							const pSub = locale === "zh" ? product.titleZh ? product.titleEn : null : product.titleZh;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: `/products/${encodeURIComponent(product.slug)}`,
								className: "group flex flex-col overflow-hidden rounded-lg border border-neutral-800 bg-neutral-900 transition-all hover:-translate-y-0.5 hover:border-orange-500/60 hover:shadow-lg hover:shadow-orange-500/5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative aspect-[4/3] w-full overflow-hidden border-b border-neutral-800 bg-neutral-950",
									children: [coverUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: coverUrl,
										alt: pTitle,
										className: "h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArchitecturalPlaceholder, { variant: "product" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "absolute top-2.5 left-2.5 rounded border border-orange-500/30 bg-black/85 px-2 py-0.5 text-[11px] font-medium text-orange-300",
										children: product.category
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-1 flex-col justify-between p-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
										className: "line-clamp-2 text-sm font-semibold text-white group-hover:text-orange-400",
										children: pTitle
									}), pSub && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 line-clamp-1 text-xs text-neutral-400",
										children: pSub
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-3 flex items-center justify-between border-t border-neutral-800 pt-2.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-sm font-semibold text-orange-400",
											children: formatHkdFromCents(product.unitPriceCents)
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1 text-xs text-neutral-400 group-hover:text-orange-400",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(locale, "查看", "View") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-3 w-3" })]
										})]
									})]
								})]
							}, product.id);
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-10",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					href: "/cases",
					className: "inline-flex items-center gap-1.5 text-xs font-medium text-neutral-400 hover:text-orange-400",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(locale, "返回項目案例", "Back to Projects") })]
				})
			})
		]
	});
}
// src/pages/cases/[slug].astro
var _slug__exports = /* @__PURE__ */ __exportAll({
	default: () => $$Slug,
	file: () => $$file,
	url: () => $$url
});
createAstro("https://astro.build");
var $$Slug = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Slug;
	const locale = getServerLocale(Astro.cookies);
	const slug = Astro.params.slug ?? "";
	const caseItem = await getCase(slug);
	if (!caseItem) return Astro.rewrite("/404");
	const title = caseItem.titleZh ? `${caseItem.titleEn} (${caseItem.titleZh})` : caseItem.titleEn;
	const canonicalPath = `/cases/${encodeURIComponent(caseItem.slug)}`;
	const description = caseItem.summaryEn || caseItem.summaryZh || caseItem.titleEn;
	return renderTemplate`${renderComponent($$result, "PublicLayout", $$PublicLayout, {
		"locale": locale,
		"title": title,
		"description": description,
		"canonicalPath": canonicalPath,
		"ogType": "article",
		"ogTitle": title,
		"ogDescription": description,
		"ogImage": caseItem.imageUrls[0]
	}, { "default": ($$result) => renderTemplate`${renderComponent($$result, "CaseDetailView", CaseDetailView, {
		"locale": locale,
		"caseItem": caseItem
	})}` })}`;
}, "/src/pages/cases/[slug].astro", void 0);
var $$file = "C:/Users/brian/Documents/excellent-furniture-platform/apps/web/src/pages/cases/[slug].astro";
var $$url = "/cases/[slug]";
// \0virtual:astro:page:src/pages/cases/[slug]@_@astro
var page = () => _slug__exports;
export { page };
