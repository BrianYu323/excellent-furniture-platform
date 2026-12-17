globalThis.process ??= {};
globalThis.process.env ??= {};
import { c as MapPin, i as t, r as require_jsx_runtime, u as ArrowRight } from "./i18n-server_DObPSZ06.mjs";
import { t as Building } from "./building_DlGnJ0up.mjs";
import { t as ArchitecturalPlaceholder } from "./ArchitecturalPlaceholder_Bv_WPPns.mjs";
// src/components/public/CaseCard.tsx
var import_jsx_runtime = require_jsx_runtime();
function CaseCard({ caseItem, locale = "zh" }) {
	const coverUrl = caseItem.imageUrls[0] ?? null;
	const primaryTitle = locale === "zh" ? caseItem.titleZh || caseItem.titleEn : caseItem.titleEn;
	const secondaryTitle = locale === "zh" ? caseItem.titleZh ? caseItem.titleEn : null : caseItem.titleZh;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
		href: `/cases/${encodeURIComponent(caseItem.slug)}`,
		className: "group flex flex-col overflow-hidden rounded-lg border border-neutral-800 bg-neutral-900 transition-all hover:-translate-y-0.5 hover:border-orange-500/60 hover:shadow-lg hover:shadow-orange-500/5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "relative aspect-[16/10] w-full overflow-hidden border-b border-neutral-800 bg-neutral-950",
			children: coverUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: coverUrl,
				alt: primaryTitle,
				className: "h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArchitecturalPlaceholder, { variant: "project" })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-1 flex-col justify-between p-5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				caseItem.tags.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mb-2.5 flex flex-wrap gap-1.5",
					children: caseItem.tags.slice(0, 3).map((tag) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded border border-orange-500/20 bg-orange-500/15 px-2 py-0.5 text-[11px] font-medium text-orange-400",
						children: tag
					}, tag))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "line-clamp-2 text-lg font-semibold text-white transition-colors group-hover:text-orange-400",
					children: primaryTitle
				}),
				secondaryTitle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 line-clamp-1 text-sm text-neutral-400",
					children: secondaryTitle
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 space-y-1.5 text-xs text-neutral-400",
					children: [caseItem.clientName && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building, { className: "h-3.5 w-3.5 shrink-0 text-orange-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate",
							children: caseItem.clientName
						})]
					}), caseItem.location && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-3.5 w-3.5 shrink-0 text-orange-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate",
							children: caseItem.location
						})]
					})]
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex items-center justify-between border-t border-neutral-800 pt-3.5 text-xs font-medium text-orange-400",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(locale, "查看項目詳情", "View Case Study") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" })]
			})]
		})]
	});
}
export { CaseCard as t };
