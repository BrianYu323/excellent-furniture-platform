globalThis.process ??= {};
globalThis.process.env ??= {};
import { n as __exportAll } from "./rolldown-runtime_SJECZJSh.mjs";
import { f as renderTemplate, r as renderComponent } from "./compiler_t9ZjuHk0.mjs";
import { t as createComponent } from "./global_BIXGu_CO.mjs";
import { t as $$AdminLayout } from "./AdminLayout_B1GR03iW.mjs";
// src/pages/admin/inquiries.astro
var inquiries_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Inquiries,
	file: () => $$file,
	url: () => $$url
});
var $$Inquiries = createComponent(($$result, $$props, $$slots) => {
	return renderTemplate`${renderComponent($$result, "AdminLayout", $$AdminLayout, { "title": "客戶查詢 / Inquiries | Admin Console" }, { "default": ($$result) => renderTemplate`${renderComponent($$result, "AdminInquiriesPage", null, {
		"client:only": "react",
		"client:component-hydration": "only",
		"client:component-path": "/src/components/admin/pages/AdminInquiriesPage.tsx",
		"client:component-export": "default"
	})}` })}`;
}, "/src/pages/admin/inquiries.astro", void 0);
var $$file = "C:/Users/brian/Documents/excellent-furniture-platform/apps/web/src/pages/admin/inquiries.astro";
var $$url = "/admin/inquiries";
// \0virtual:astro:page:src/pages/admin/inquiries@_@astro
var page = () => inquiries_exports;
export { page };
