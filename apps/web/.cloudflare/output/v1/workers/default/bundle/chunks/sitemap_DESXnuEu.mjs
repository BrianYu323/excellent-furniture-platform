globalThis.process ??= {};
globalThis.process.env ??= {};
import { n as __exportAll } from "./rolldown-runtime_SJECZJSh.mjs";
import { n as getCases, o as getProducts } from "./api_CafInOpQ.mjs";
import { u as toAbsoluteUrl } from "./seo_2j-0LyUa.mjs";
// src/pages/sitemap.xml.ts
var sitemap_xml_exports = /* @__PURE__ */ __exportAll({ GET: () => GET });
function escapeXml(value) {
	return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
var GET = async () => {
	const [productsRes, casesRes] = await Promise.all([getProducts({
		page: 1,
		pageSize: 100
	}), getCases({
		page: 1,
		pageSize: 100
	})]);
	const nowIso = (/* @__PURE__ */ new Date()).toISOString();
	const xml = [
		"<?xml version=\"1.0\" encoding=\"UTF-8\"?>",
		"<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">",
		...[
			{
				url: toAbsoluteUrl("/"),
				lastmod: nowIso,
				changefreq: "weekly",
				priority: "1.0"
			},
			{
				url: toAbsoluteUrl("/products"),
				lastmod: nowIso,
				changefreq: "daily",
				priority: "0.9"
			},
			{
				url: toAbsoluteUrl("/cases"),
				lastmod: nowIso,
				changefreq: "weekly",
				priority: "0.8"
			},
			{
				url: toAbsoluteUrl("/contact"),
				lastmod: nowIso,
				changefreq: "monthly",
				priority: "0.7"
			},
			...productsRes.items.map((product) => ({
				url: toAbsoluteUrl(`/products/${encodeURIComponent(product.slug || product.id)}`),
				lastmod: new Date(product.updatedAt).toISOString(),
				changefreq: "weekly",
				priority: "0.8"
			})),
			...casesRes.items.map((caseItem) => ({
				url: toAbsoluteUrl(`/cases/${encodeURIComponent(caseItem.slug)}`),
				lastmod: new Date(caseItem.updatedAt).toISOString(),
				changefreq: "monthly",
				priority: "0.75"
			}))
		].map((entry) => `  <url><loc>${escapeXml(entry.url)}</loc><lastmod>${entry.lastmod}</lastmod><changefreq>${entry.changefreq}</changefreq><priority>${entry.priority}</priority></url>`),
		"</urlset>"
	].join("\n");
	return new Response(xml, {
		status: 200,
		headers: {
			"Content-Type": "application/xml; charset=utf-8",
			"Cache-Control": "public, max-age=300, s-maxage=300"
		}
	});
};
// \0virtual:astro:page:src/pages/sitemap.xml@_@ts
var page = () => sitemap_xml_exports;
export { page };
