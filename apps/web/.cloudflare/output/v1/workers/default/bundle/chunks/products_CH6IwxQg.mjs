globalThis.process ??= {};
globalThis.process.env ??= {};
import { n as __exportAll } from "./rolldown-runtime_SJECZJSh.mjs";
import { f as renderTemplate, r as renderComponent } from "./compiler_t9ZjuHk0.mjs";
import { t as createComponent } from "./global_BIXGu_CO.mjs";
import { t as $$AdminLayout } from "./AdminLayout_B1GR03iW.mjs";
// src/pages/admin/products.astro
var products_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Products,
	file: () => $$file,
	url: () => $$url
});
var $$Products = createComponent(($$result, $$props, $$slots) => {
	return renderTemplate`${renderComponent($$result, "AdminLayout", $$AdminLayout, { "title": "產品管理 / Products | Admin Console" }, { "default": ($$result) => renderTemplate`${renderComponent($$result, "AdminProductsPage", null, {
		"client:only": "react",
		"client:component-hydration": "only",
		"client:component-path": "/src/components/admin/pages/AdminProductsPage.tsx",
		"client:component-export": "default"
	})}` })}`;
}, "/src/pages/admin/products.astro", void 0);
var $$file = "C:/Users/brian/Documents/excellent-furniture-platform/apps/web/src/pages/admin/products.astro";
var $$url = "/admin/products";
// \0virtual:astro:page:src/pages/admin/products@_@astro
var page = () => products_exports;
export { page };
