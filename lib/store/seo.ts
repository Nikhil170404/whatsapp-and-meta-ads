import type { Product, Store } from "./types";

export const PLATFORM_URL = "https://www.replykaro.in";

export const storeUrl = (s: Pick<Store, "slug" | "custom_domain" | "domain_verified">) =>
  s.custom_domain && s.domain_verified ? `https://${s.custom_domain}` : `${PLATFORM_URL}/s/${s.slug}`;

export const productUrl = (s: Store, p: Pick<Product, "slug">) => `${storeUrl(s)}/p/${p.slug}`;

export const storeTitle = (s: Store) => s.seo_title || [s.name, s.tagline || (s.city ? `Shop online in ${s.city}` : "Shop online")].join(" | ");
export const storeDescription = (s: Store) =>
  (s.seo_description || s.about || s.tagline || `Order online from ${s.name}${s.city ? ` in ${s.city}` : ""}.`).slice(0, 170);

export function storeJsonLd(s: Store) {
  return {
    "@context": "https://schema.org",
    "@type": "OnlineStore",
    name: s.name,
    url: storeUrl(s),
    description: storeDescription(s),
    ...(s.logo_url ? { logo: s.logo_url } : {}),
    ...(s.city ? { address: { "@type": "PostalAddress", addressLocality: s.city } } : {}),
  };
}

export function productJsonLd(s: Store, p: Product) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    ...(p.description ? { description: p.description.slice(0, 5000) } : {}),
    ...(p.image_url ? { image: p.image_url } : {}),
    ...(p.category ? { category: p.category } : {}),
    brand: { "@type": "Brand", name: s.name },
    offers: {
      "@type": "Offer",
      url: productUrl(s, p),
      price: (p.price / 100).toFixed(2),
      priceCurrency: s.currency,
      availability: `https://schema.org/${p.stock === 0 ? "OutOfStock" : "InStock"}`,
    },
  };
}

/** JSON for a <script> tag; "<" is escaped so shop text can never close the tag. */
export const safeJson = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

export interface Check { label: string; ok: boolean; fix: string }

/** Plain checks a shop owner can act on. It measures the page, not the search ranking. */
export function seoChecks(s: Store, products: Product[]): { score: number; checks: Check[] } {
  const active = products.filter((p) => p.is_active);
  const every = (f: (p: Product) => boolean) => active.length > 0 && active.every(f);
  const checks: Check[] = [
    { label: "Shop is published", ok: s.is_published && !s.is_suspended, fix: "Publish your shop in Customise." },
    { label: "Search title written", ok: !!s.seo_title && s.seo_title.length >= 20, fix: "Write a search title of 20 to 70 letters: what you sell and where." },
    { label: "Search description written", ok: !!s.seo_description && s.seo_description.length >= 70, fix: "Write 70 to 170 letters describing what you sell." },
    { label: "About section", ok: (s.about?.length ?? 0) >= 150, fix: "Tell your story in at least 150 letters." },
    { label: "City added", ok: !!s.city, fix: "Add your city so local searches can find you." },
    { label: "Logo added", ok: !!s.logo_url, fix: "Upload or make a logo in Design." },
    { label: "At least 5 products", ok: active.length >= 5, fix: "Add more products. Each one is a new page that can be found." },
    { label: "Every product has a photo", ok: every((p) => !!p.image_url), fix: "Add a photo to each product." },
    { label: "Every product has a description", ok: every((p) => (p.description?.length ?? 0) >= 80), fix: "Describe each product in at least 80 letters, in your own words." },
    { label: "Google Search Console code", ok: !!s.google_verification, fix: "Add your site in Google Search Console and paste the code here." },
    { label: "Own domain", ok: !!s.custom_domain && s.domain_verified, fix: "Connect your own domain." },
  ];
  return { score: Math.round((checks.filter((c) => c.ok).length / checks.length) * 100), checks };
}
