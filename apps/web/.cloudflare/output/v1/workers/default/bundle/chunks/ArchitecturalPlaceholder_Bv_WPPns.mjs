globalThis.process ??= {};
globalThis.process.env ??= {};
import { d as createLucideIcon, r as require_jsx_runtime } from "./i18n-server_DObPSZ06.mjs";
import { t as BuildingComplex } from "./building-complex_qnwyy9KU.mjs";
// ../../node_modules/.pnpm/lucide-react@1.91.0_@types+react@19.3.3_react@19.3.1/node_modules/lucide-react/dist/esm/icons/armchair.mjs
var __iconData = {
	name: "armchair",
	size: 24,
	node: [
		["path", {
			d: "M19 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3",
			key: "irtipd"
		}],
		["path", {
			d: "M3 16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z",
			key: "1qyhux"
		}],
		["path", {
			d: "M5 18v2",
			key: "ppbyun"
		}],
		["path", {
			d: "M19 18v2",
			key: "gy7782"
		}]
	]
};
__iconData.node;
var Armchair = createLucideIcon(__iconData);
// src/components/public/ArchitecturalPlaceholder.tsx
var import_jsx_runtime = require_jsx_runtime();
function ArchitecturalPlaceholder({ variant = "product", label, className = "" }) {
	const Icon = variant === "project" ? BuildingComplex : Armchair;
	const defaultLabel = variant === "project" ? "項目實景待上載 / Project Preview" : "產品圖片 / Product Spec";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-neutral-900 via-neutral-950 to-black text-neutral-400 ${className}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			"aria-hidden": "true",
			className: "pointer-events-none absolute inset-0 opacity-40",
			style: {
				backgroundImage: "linear-gradient(to right, rgba(249,115,22,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(249,115,22,0.14) 1px, transparent 1px)",
				backgroundSize: "24px 24px"
			}
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative z-10 flex flex-col items-center gap-2 px-4 text-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex h-12 w-12 items-center justify-center rounded-full border border-orange-500/30 bg-neutral-900/90 text-orange-400 shadow-xs",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-6 w-6 stroke-[1.5]" })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-[11px] font-medium tracking-wide text-neutral-400",
				children: label ?? defaultLabel
			})]
		})]
	});
}
export { ArchitecturalPlaceholder as t };
