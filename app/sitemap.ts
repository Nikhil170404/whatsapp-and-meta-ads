import { MetadataRoute } from "next";
import { storeDb } from "@/lib/store/data";
import { ARTICLES } from "@/lib/store-blog";
import { SITE_TEMPLATES } from "@/lib/site/templates";

const BASE_URL = "https://www.replykaro.in";

export const revalidate = 3600;

/** Shops on replykaro.in addresses. Shops on their own domain publish their own sitemap there. */
async function shopPages(): Promise<MetadataRoute.Sitemap> {
  try {
    const { data } = await storeDb().from("stores").select("slug, updated_at").eq("is_published", true).eq("is_suspended", false).eq("domain_verified", false).limit(5000);
    return (data ?? []).map((s: { slug: string; updated_at: string }) => ({ url: `${BASE_URL}/s/${s.slug}`, lastModified: s.updated_at, changeFrequency: "daily" as const, priority: 0.5 }));
  } catch {
    return []; // a build without database access still produces the platform pages
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Bump when page content changes materially; a fresh date on every request tells crawlers nothing.
  const now = "2026-10-01T00:00:00.000Z";

  const platform: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${BASE_URL}/templates`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/pricing`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/refunds`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.2,
    },
    {
      url: `${BASE_URL}/signin`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/privacy`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${BASE_URL}/terms`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${BASE_URL}/data-deletion`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.2,
    },
    {
      url: `${BASE_URL}/data-request`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.2,
    },
  ];
  const guides: MetadataRoute.Sitemap = [
    ...["/how-it-works", "/blog"].map((path) => ({ url: `${BASE_URL}${path}`, lastModified: now, priority: 0.8 })),
    ...ARTICLES.map((a) => ({ url: `${BASE_URL}/blog/${a.slug}`, lastModified: a.date, priority: 0.7 })),
  ];
  return [...platform, ...guides, ...(await shopPages())];
}
