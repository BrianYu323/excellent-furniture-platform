globalThis.process ??= {};
globalThis.process.env ??= {};
import { n as __exportAll } from "./rolldown-runtime_SJECZJSh.mjs";
import { f as renderTemplate, r as renderComponent } from "./compiler_t9ZjuHk0.mjs";
import { t as createComponent } from "./global_BIXGu_CO.mjs";
import { t as $$AdminLayout } from "./AdminLayout_B1GR03iW.mjs";
// src/pages/admin/cases.astro
var cases_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Cases,
	file: () => $$file,
	url: () => $$url
});
var $$Cases = createComponent(($$result, $$props, $$slots) => {
	return renderTemplate`${renderComponent($$result, "AdminLayout", $$AdminLayout, { "title": "項目案例 / Cases | Admin Console" }, { "default": ($$result) => renderTemplate`${renderComponent($$result, "AdminCasesPage", null, {
		"client:only": "react",
		"client:component-hydration": "only",
		"client:component-path": "/src/components/admin/pages/AdminCasesPage.tsx",
		"client:component-export": "default"
	})}` })}`;
}, "/src/pages/admin/cases.astro", void 0);
var $$file = "C:/Users/brian/Documents/excellent-furniture-platform/apps/web/src/pages/admin/cases.astro";
var $$url = "/admin/cases";
// \0virtual:astro:page:src/pages/admin/cases@_@astro
var page = () => cases_exports;
export { page };
