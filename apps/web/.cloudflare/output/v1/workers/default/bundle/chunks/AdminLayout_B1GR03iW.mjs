globalThis.process ??= {};
globalThis.process.env ??= {};
import { b as createAstro, f as renderTemplate, l as renderSlot, m as renderHead } from "./compiler_t9ZjuHk0.mjs";
import { t as createComponent } from "./global_BIXGu_CO.mjs";
// src/layouts/AdminLayout.astro
createAstro("https://astro.build");
var $$AdminLayout = createComponent(($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$AdminLayout;
	const { title = "Admin Console | Excellent Office Furniture Limited" } = Astro.props;
	return renderTemplate`<html lang="zh-HK"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>${title}</title><meta name="robots" content="noindex, nofollow"><link rel="icon" href="/images/logo.jpg"><link rel="apple-touch-icon" href="/images/logo.jpg">${renderHead($$result)}</head><body class="min-h-screen bg-neutral-950 text-neutral-100 antialiased">${renderSlot($$result, $$slots["default"])}</body></html>`;
}, "/src/layouts/AdminLayout.astro", void 0);
export { $$AdminLayout as t };
