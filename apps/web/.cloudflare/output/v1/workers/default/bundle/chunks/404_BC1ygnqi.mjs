globalThis.process ??= {};
globalThis.process.env ??= {};
import { n as __exportAll } from "./rolldown-runtime_SJECZJSh.mjs";
import { b as createAstro, f as renderTemplate, p as maybeRenderHead, r as renderComponent } from "./compiler_t9ZjuHk0.mjs";
import { t as createComponent } from "./global_BIXGu_CO.mjs";
import { t as ArrowLeft } from "./arrow-left_nNZoRoqq.mjs";
import { t as Compass } from "./compass_DQeAaudH.mjs";
import { i as t, n as $$PublicLayout, t as getServerLocale } from "./i18n-server_DObPSZ06.mjs";
// src/pages/404.astro
var _404_exports = /* @__PURE__ */ __exportAll({
	default: () => $$404,
	file: () => $$file,
	url: () => $$url
});
createAstro("https://astro.build");
var $$404 = createComponent(($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$404;
	const locale = getServerLocale(Astro.cookies);
	Astro.response.status = 404;
	return renderTemplate`${renderComponent($$result, "PublicLayout", $$PublicLayout, {
		"locale": locale,
		"title": "找不到頁面 / Page Not Found",
		"description": "The requested page could not be found.",
		"noindex": true
	}, { "default": ($$result) => renderTemplate`${maybeRenderHead($$result)}<div class="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center sm:px-6 lg:px-8"><div class="flex h-14 w-14 items-center justify-center rounded-full border border-orange-500/30 bg-orange-500/10 text-orange-400">${renderComponent($$result, "Compass", Compass, { "className": "h-7 w-7" })}</div><p class="mt-6 font-mono text-xs font-semibold tracking-widest text-orange-400 uppercase">404 · ${t(locale, "找不到頁面", "Not Found")}</p><h1 class="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">${t(locale, "此頁面或產品已下架或不存在", "This page or item could not be found")}</h1><p class="mt-3 text-sm leading-relaxed text-neutral-400">${t(locale, "您尋找的產品、工程案例或頁面可能已更新或移除。歡迎返回首頁或瀏覽我們的最新商業辦公家俬目錄。", "The product, case study, or page you requested may have been moved or updated. Return home or browse our active commercial catalog.")}</p><div class="mt-8 flex flex-wrap items-center justify-center gap-3"><a href="/" class="inline-flex items-center gap-2 rounded-md bg-orange-500 px-5 py-2.5 text-sm font-semibold text-neutral-950 transition-colors hover:bg-orange-400">${renderComponent($$result, "ArrowLeft", ArrowLeft, { "className": "h-4 w-4" })}<span>${t(locale, "返回首頁", "Back to Home")}</span></a><a href="/products" class="inline-flex items-center gap-2 rounded-md border border-neutral-700 bg-neutral-900 px-5 py-2.5 text-sm font-medium text-neutral-100 transition-colors hover:border-orange-500/50 hover:bg-neutral-800"><span>${t(locale, "瀏覽產品目錄", "Browse Products")}</span></a></div></div>` })}`;
}, "/src/pages/404.astro", void 0);
var $$file = "C:/Users/brian/Documents/excellent-furniture-platform/apps/web/src/pages/404.astro";
var $$url = "/404";
// \0virtual:astro:page:src/pages/404@_@astro
var page = () => _404_exports;
export { page };
