import type { APIRoute } from "astro";
import { getCases, getProducts } from "@/lib/api";
import { toAbsoluteUrl } from "@/lib/seo";

interface SitemapEntry {
  url: string;
  lastmod: string;
  changefreq: "daily" | "weekly" | "monthly";
  priority: string;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export const GET: APIRoute = async () => {
  const [productsRes, casesRes] = await Promise.all([
    getProducts({ page: 1, pageSize: 100 }),
    getCases({ page: 1, pageSize: 100 }),
  ]);

  const nowIso = new Date().toISOString();

  const entries: SitemapEntry[] = [
    { url: toAbsoluteUrl("/"), lastmod: nowIso, changefreq: "weekly", priority: "1.0" },
    { url: toAbsoluteUrl("/products"), lastmod: nowIso, changefreq: "daily", priority: "0.9" },
    { url: toAbsoluteUrl("/cases"), lastmod: nowIso, changefreq: "weekly", priority: "0.8" },
    { url: toAbsoluteUrl("/contact"), lastmod: nowIso, changefreq: "monthly", priority: "0.7" },
    ...productsRes.items.map((product) => ({
      url: toAbsoluteUrl(`/products/${encodeURIComponent(product.slug || product.id)}`),
      lastmod: new Date(product.updatedAt).toISOString(),
      changefreq: "weekly" as const,
      priority: "0.8",
    })),
    ...casesRes.items.map((caseItem) => ({
      url: toAbsoluteUrl(`/cases/${encodeURIComponent(caseItem.slug)}`),
      lastmod: new Date(caseItem.updatedAt).toISOString(),
      changefreq: "monthly" as const,
      priority: "0.75",
    })),
  ];

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries.map(
      (entry) =>
        `  <url><loc>${escapeXml(entry.url)}</loc><lastmod>${entry.lastmod}</lastmod><changefreq>${entry.changefreq}</changefreq><priority>${entry.priority}</priority></url>`,
    ),
    "</urlset>",
  ].join("\n");

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=300",
    },
  });
};
