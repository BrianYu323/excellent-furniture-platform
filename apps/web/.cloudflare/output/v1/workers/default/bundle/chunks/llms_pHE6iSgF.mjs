globalThis.process ??= {};
globalThis.process.env ??= {};
import { n as __exportAll } from "./rolldown-runtime_SJECZJSh.mjs";
import { d as DEFAULT_COMPANY_PROFILE, f as formatHkdFromCents, l as getSiteUrl, n as HOME_FAQS, t as COMPANY_FAX, u as toAbsoluteUrl } from "./seo_2j-0LyUa.mjs";
import { a as getProductCategories, n as getCases, o as getProducts } from "./api_CafInOpQ.mjs";
// src/pages/llms.txt.ts
var llms_txt_exports = /* @__PURE__ */ __exportAll({ GET: () => GET });
var GET = async () => {
	const [categories, productsRes, casesRes] = await Promise.all([
		getProductCategories(),
		getProducts({
			page: 1,
			pageSize: 100
		}),
		getCases({
			page: 1,
			pageSize: 100
		})
	]);
	const siteUrl = getSiteUrl();
	const lines = [
		`# ${DEFAULT_COMPANY_PROFILE.nameLegalEn} (${DEFAULT_COMPANY_PROFILE.nameZh} / 卓越辦公家俬有限公司)`,
		"",
		"> Hong Kong B2B commercial office furniture supplier and turnkey workspace fit-out specialist with over 30 years of local experience.",
		"",
		"## Company & Showroom Details",
		`- Legal Name: ${DEFAULT_COMPANY_PROFILE.nameLegalEn} (卓越辦公家俬有限公司)`,
		`- Website: ${siteUrl}`,
		`- Showroom & Office Address: ${DEFAULT_COMPANY_PROFILE.addressEn} (九龍觀塘偉業街221號美德工業大廈2樓F座229室)`,
		`- Telephone: +852 ${DEFAULT_COMPANY_PROFILE.phone}`,
		`- Fax: +852 ${COMPANY_FAX}`,
		"- Service Area: Hong Kong (Kowloon, Hong Kong Island, New Territories)",
		`- Currency: ${DEFAULT_COMPANY_PROFILE.currency} (${DEFAULT_COMPANY_PROFILE.currencyNote})`,
		`- Standard Quotation Validity: ${DEFAULT_COMPANY_PROFILE.defaultValidityTerms}`,
		"- Delivery & Installation: Flexible lead times based on stock availability, order quantity, and custom sizing (confirmed on official SQ quotation)",
		`- Standard Payment Terms: ${DEFAULT_COMPANY_PROFILE.defaultPaymentTerms}`,
		"",
		"## Key Pages",
		`- Home: ${toAbsoluteUrl("/")}`,
		`- Product Catalog: ${toAbsoluteUrl("/products")}`,
		`- Completed Case Studies: ${toAbsoluteUrl("/cases")}`,
		`- Request a Quotation / Contact: ${toAbsoluteUrl("/contact")}`,
		""
	];
	if (categories.length > 0) {
		lines.push("## Product Categories");
		for (const category of categories) lines.push(`- ${category}: ${toAbsoluteUrl(`/products?category=${encodeURIComponent(category)}`)}`);
		lines.push("");
	}
	lines.push("## Active Commercial Products (HKD)");
	if (productsRes.items.length === 0) lines.push("- Live catalog currently updating. Contact +852 2545 0405 for full specifications.");
	else for (const product of productsRes.items) {
		const url = toAbsoluteUrl(`/products/${encodeURIComponent(product.slug || product.id)}`);
		const zh = product.titleZh ? ` / ${product.titleZh}` : "";
		const dims = product.dimensionsText ? ` | ${product.dimensionsText}` : "";
		const price = `${formatHkdFromCents(product.unitPriceCents)} / ${product.unit}`;
		lines.push(`- **${product.titleEn}${zh}** (SKU: \`${product.sku}\`, Category: ${product.category}${dims}, Price: ${price}): ${url}`);
	}
	lines.push("");
	lines.push("## Published Hong Kong Case Studies");
	if (casesRes.items.length === 0) lines.push("- Case study portfolio currently updating.");
	else for (const caseItem of casesRes.items) {
		const url = toAbsoluteUrl(`/cases/${encodeURIComponent(caseItem.slug)}`);
		const zh = caseItem.titleZh ? ` / ${caseItem.titleZh}` : "";
		const loc = caseItem.location ? ` (${caseItem.location})` : "";
		const tags = caseItem.tags.length > 0 ? ` [${caseItem.tags.join(", ")}]` : "";
		lines.push(`- **${caseItem.titleEn}${zh}**${loc}${tags}: ${url}`);
	}
	lines.push("");
	lines.push("## Frequently Asked Questions");
	for (const faq of HOME_FAQS) lines.push(`- **${faq.questionEn} (${faq.questionZh})**: ${faq.answerEn}`);
	return new Response(lines.join("\n"), {
		status: 200,
		headers: {
			"Content-Type": "text/plain; charset=utf-8",
			"Cache-Control": "public, max-age=300, s-maxage=300"
		}
	});
};
// \0virtual:astro:page:src/pages/llms.txt@_@ts
var page = () => llms_txt_exports;
export { page };
