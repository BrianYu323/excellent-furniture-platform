globalThis.process ??= {};
globalThis.process.env ??= {};
import { n as __exportAll } from "./rolldown-runtime_SJECZJSh.mjs";
import { f as renderTemplate, r as renderComponent } from "./compiler_t9ZjuHk0.mjs";
import { t as createComponent } from "./global_BIXGu_CO.mjs";
import { t as $$AdminLayout } from "./AdminLayout_B1GR03iW.mjs";
// src/pages/admin/ai.astro
var ai_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Ai,
	file: () => $$file,
	url: () => $$url
});
var $$Ai = createComponent(($$result, $$props, $$slots) => {
	return renderTemplate`${renderComponent($$result, "AdminLayout", $$AdminLayout, { "title": "AI 助手 / AI Workbench | Admin Console" }, { "default": ($$result) => renderTemplate`${renderComponent($$result, "AdminAiPage", null, {
		"client:only": "react",
		"client:component-hydration": "only",
		"client:component-path": "/src/components/admin/pages/AdminAiPage.tsx",
		"client:component-export": "default"
	})}` })}`;
}, "/src/pages/admin/ai.astro", void 0);
var $$file = "C:/Users/brian/Documents/excellent-furniture-platform/apps/web/src/pages/admin/ai.astro";
var $$url = "/admin/ai";
// \0virtual:astro:page:src/pages/admin/ai@_@astro
var page = () => ai_exports;
export { page };
