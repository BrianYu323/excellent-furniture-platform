globalThis.process ??= {};
globalThis.process.env ??= {};
import { n as __exportAll } from "./rolldown-runtime_SJECZJSh.mjs";
import { f as renderTemplate, r as renderComponent } from "./compiler_t9ZjuHk0.mjs";
import { t as createComponent } from "./global_BIXGu_CO.mjs";
import { t as $$AdminLayout } from "./AdminLayout_B1GR03iW.mjs";
// src/pages/admin/index.astro
var admin_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Index,
	file: () => $$file,
	url: () => $$url
});
var $$Index = createComponent(($$result, $$props, $$slots) => {
	return renderTemplate`${renderComponent($$result, "AdminLayout", $$AdminLayout, { "title": "後台總覽 / Overview | Admin Console" }, { "default": ($$result) => renderTemplate`${renderComponent($$result, "AdminOverviewPage", null, {
		"client:only": "react",
		"client:component-hydration": "only",
		"client:component-path": "/src/components/admin/pages/AdminOverviewPage.tsx",
		"client:component-export": "default"
	})}` })}`;
}, "/src/pages/admin/index.astro", void 0);
var $$file = "C:/Users/brian/Documents/excellent-furniture-platform/apps/web/src/pages/admin/index.astro";
var $$url = "/admin";
// \0virtual:astro:page:src/pages/admin/index@_@astro
var page = () => admin_exports;
export { page };
