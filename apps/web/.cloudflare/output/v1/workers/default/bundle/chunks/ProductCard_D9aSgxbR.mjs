globalThis.process ??= {};
globalThis.process.env ??= {};
import { i as t, r as require_jsx_runtime, u as ArrowRight } from "./i18n-server_DObPSZ06.mjs";
import { t as Ruler } from "./ruler_wE01Xd9k.mjs";
import { f as formatHkdFromCents } from "./seo_2j-0LyUa.mjs";
import { t as ArchitecturalPlaceholder } from "./ArchitecturalPlaceholder_Bv_WPPns.mjs";
// src/components/public/ProductCard.tsx
var import_jsx_runtime = require_jsx_runtime();
function ProductCard({ product, locale = "zh" }) {
	const coverUrl = product.imageUrls[0] ?? null;
	const href = `/products/${encodeURIComponent(product.slug || product.id)}`;
	const primaryTitle = locale === "zh" ? product.titleZh || product.titleEn : product.titleEn;
	const secondaryTitle = locale === "zh" ? product.titleZh ? product.titleEn : null : product.titleZh;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
		href,
		className: "group flex flex-col overflow-hidden rounded-lg border border-neutral-800 bg-neutral-900 transition-all hover:-translate-y-0.5 hover:border-orange-500/60 hover:shadow-lg hover:shadow-orange-500/5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative aspect-[4/3] w-full overflow-hidden border-b border-neutral-800 bg-neutral-950",
			children: [coverUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: coverUrl,
				alt: primaryTitle,
				className: "h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArchitecturalPlaceholder, { variant: "product" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "absolute top-3 left-3 rounded border border-orange-500/30 bg-black/85 px-2.5 py-1 text-[11px] font-medium tracking-wide text-orange-300 backdrop-blur-xs",
				children: product.category
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-1 flex-col justify-between p-5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "line-clamp-2 text-base font-semibold text-white transition-colors group-hover:text-orange-400",
					children: primaryTitle
				}),
				secondaryTitle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 line-clamp-1 text-sm text-neutral-400",
					children: secondaryTitle
				}),
				product.dimensionsText && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2.5 inline-flex items-center gap-1.5 text-xs text-neutral-400",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ruler, { className: "h-3.5 w-3.5 shrink-0 text-orange-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "line-clamp-1",
						children: product.dimensionsText
					})]
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex items-end justify-between border-t border-neutral-800 pt-3.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-lg font-semibold text-orange-400",
					children: formatHkdFromCents(product.unitPriceCents)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "ml-1 text-xs text-neutral-400",
					children: ["/ ", product.unit]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "inline-flex items-center gap-1 text-xs font-medium text-neutral-400 transition-colors group-hover:text-orange-400",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(locale, "詳情", "View") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" })]
				})]
			})]
		})]
	});
}
export { ProductCard as t };
