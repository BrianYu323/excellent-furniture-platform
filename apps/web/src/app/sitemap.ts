import type { MetadataRoute } from "next";
import { getCases, getProducts } from "@/lib/api";
import { toAbsoluteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [productsRes, casesRes] = await Promise.all([
    getProducts({ page: 1, pageSize: 100 }),
    getCases({ page: 1, pageSize: 100 }),
  ]);

  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: toAbsoluteUrl("/"),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: toAbsoluteUrl("/products"),
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: toAbsoluteUrl("/cases"),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: toAbsoluteUrl("/contact"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];

  const productEntries: MetadataRoute.Sitemap = productsRes.items.map((product) => ({
    url: toAbsoluteUrl(`/products/${encodeURIComponent(product.slug || product.id)}`),
    lastModified: new Date(product.updatedAt),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const caseEntries: MetadataRoute.Sitemap = casesRes.items.map((caseItem) => ({
    url: toAbsoluteUrl(`/cases/${encodeURIComponent(caseItem.slug)}`),
    lastModified: new Date(caseItem.updatedAt),
    changeFrequency: "monthly",
    priority: 0.75,
  }));

  return [...staticEntries, ...productEntries, ...caseEntries];
}
