globalThis.process ??= {};
globalThis.process.env ??= {};
import { n as __exportAll } from "./rolldown-runtime_SJECZJSh.mjs";
import { f as renderTemplate, r as renderComponent } from "./compiler_t9ZjuHk0.mjs";
import { t as createComponent } from "./global_BIXGu_CO.mjs";
import { t as $$AdminLayout } from "./AdminLayout_B1GR03iW.mjs";
// src/pages/admin/documents.astro
var documents_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Documents,
	file: () => $$file,
	url: () => $$url
});
var $$Documents = createComponent(($$result, $$props, $$slots) => {
	return renderTemplate`${renderComponent($$result, "AdminLayout", $$AdminLayout, { "title": "報價與單據 / Documents | Admin Console" }, { "default": ($$result) => renderTemplate`${renderComponent($$result, "AdminDocumentsPage", null, {
		"client:only": "react",
		"client:component-hydration": "only",
		"client:component-path": "/src/components/admin/pages/AdminDocumentsPage.tsx",
		"client:component-export": "default"
	})}` })}`;
}, "/src/pages/admin/documents.astro", void 0);
var $$file = "C:/Users/brian/Documents/excellent-furniture-platform/apps/web/src/pages/admin/documents.astro";
var $$url = "/admin/documents";
// \0virtual:astro:page:src/pages/admin/documents@_@astro
var page = () => documents_exports;
export { page };
