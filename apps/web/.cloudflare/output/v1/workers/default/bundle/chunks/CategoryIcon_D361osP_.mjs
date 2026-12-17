globalThis.process ??= {};
globalThis.process.env ??= {};
import { r as require_jsx_runtime } from "./i18n-server_DObPSZ06.mjs";
// src/components/public/CategoryIcon.tsx
var import_jsx_runtime = require_jsx_runtime();
/**
* Maps a product category label to its unified architectural icon variant.
* Matches "ergonomic" before general seating keywords so Ergonomic Seating and
* Office Chairs keep distinct silhouettes.
*/
function resolveCategoryIconKind(category) {
	const key = category.trim().toLowerCase();
	if (key.includes("accessor") || key.includes("acoustic") || key.includes("sound")) return "acoustic";
	if (key.includes("conference") || key.includes("meeting") || key.includes("boardroom") || key.includes("training")) return "conference";
	if (key.includes("ergonomic")) return "ergonomic";
	if (key.includes("chair") || key.includes("seating")) return "chair";
	if (key.includes("filing") || key.includes("storage") || key.includes("cabinet") || key.includes("locker") || key.includes("pedestal")) return "storage";
	if (key.includes("partition") || key.includes("panel") || key.includes("divider") || key.includes("screen")) return "partitions";
	if (key.includes("reception") || key.includes("lounge") || key.includes("sofa") || key.includes("lobby")) return "lounge";
	if (key.includes("workstation") || key.includes("desk") || key.includes("bench")) return "workstations";
	if (key.includes("fit-out") || key.includes("fitout") || key.includes("renovation") || key.includes("turnkey")) return "fitout";
	return "default";
}
/**
* Renders an architectural line-art SVG icon sharing a consistent 24x24 grid
* and 1.75px stroke theme across all commercial furniture categories.
*/
function CategoryIcon({ category, className = "h-5 w-5" }) {
	const kind = resolveCategoryIconKind(category);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		viewBox: "0 0 24 24",
		fill: "none",
		stroke: "currentColor",
		strokeWidth: 1.75,
		strokeLinecap: "round",
		strokeLinejoin: "round",
		"aria-hidden": "true",
		className,
		children: renderCategoryPaths(kind)
	});
}
function renderCategoryPaths(kind) {
	switch (kind) {
		case "acoustic": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "3.5",
				y: "4.5",
				width: "17",
				height: "15",
				rx: "2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M7.5 10.5v3" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M10.5 8v8" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M13.5 9.5v5" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M16.5 10.5v3" })
		] });
		case "conference": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "6",
				y: "7.5",
				width: "12",
				height: "9",
				rx: "2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M10 12h4" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M8.5 4.5h2.5" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M13 4.5h2.5" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M8.5 19.5h2.5" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M13 19.5h2.5" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M3.25 10.25v3.5" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M20.75 10.25v3.5" })
		] });
		case "ergonomic": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M9.5 3h5" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 3v2.5" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "8",
				y: "5.5",
				width: "8",
				height: "7",
				rx: "2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M9.5 10c1.5.7 3.5.7 5 0" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M5.5 10.5H7v3.5h1" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M18.5 10.5H17v3.5h-1" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M7.5 14.5h9" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 14.5v5" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M7.5 21 12 19l4.5 2" })
		] });
		case "chair": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M7 5.5A1.5 1.5 0 0 1 8.5 4h7A1.5 1.5 0 0 1 17 5.5V13H7V5.5Z" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M7 8.5h10" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M5 10.5v3A2.5 2.5 0 0 0 7.5 16h9a2.5 2.5 0 0 0 2.5-2.5v-3" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 16v4.5" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M8 20.5h8" })
		] });
		case "storage": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "5",
				y: "3",
				width: "14",
				height: "18",
				rx: "1.5"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M5 9h14" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M5 15h14" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M10 6h4" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M10 12h4" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M10 18h4" })
		] });
		case "partitions": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M3 6.5 8.5 4.5v13L3 19.5v-13Z" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M8.5 4.5 15.5 6.5v13l-7-2v-13Z" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M15.5 6.5 21 4.5v13l-5.5 2v-13Z" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M3 11.5 8.5 9.5 15.5 11.5 21 9.5" })
		] });
		case "lounge": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M5.5 10V7.5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2V10" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 5.5V13" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M3.5 11.5A1.5 1.5 0 0 1 5 10h.5a1.5 1.5 0 0 1 1.5 1.5V13h10v-1.5A1.5 1.5 0 0 1 18.5 10h.5a1.5 1.5 0 0 1 1.5 1.5v5a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1v-5Z" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M6 17.5v2" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M18 17.5v2" })
		] });
		case "workstations": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "7.5",
				y: "4.5",
				width: "9",
				height: "5.5",
				rx: "1"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 10v2" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M3 12h18" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M5 12v7.5" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M14.5 12v7.5H19V12" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M14.5 15.75H19" })
		] });
		case "fitout": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "3.5",
				y: "3.5",
				width: "17",
				height: "17",
				rx: "1.5"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M3.5 11h7.5v9.5" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M11 3.5v4" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M15 11h5.5" })
		] });
		default: return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 3.5 3.5 8 12 12.5 20.5 8 12 3.5Z" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M3.5 12 12 16.5 20.5 12" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M3.5 16 12 20.5 20.5 16" })
		] });
	}
}
export { CategoryIcon as t };
