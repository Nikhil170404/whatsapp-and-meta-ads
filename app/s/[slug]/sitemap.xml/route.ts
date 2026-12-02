import { getPublicStore, listPages, listProducts } from "@/lib/store/data";
import { productUrl, storeUrl } from "@/lib/store/seo";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const store = await getPublicStore((await params).slug);
  if (!store) return new Response("Not found", { status: 404 });
  const pages = [{ url: storeUrl(store), at: store.updated_at }, ...(await listProducts(store.id)).map((p) => ({ url: productUrl(store, p), at: p.updated_at })), ...(await listPages(store.id)).map((p) => ({ url: `${storeUrl(store)}/page/${p.slug}`, at: p.updated_at }))];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map((p) => `<url><loc>${p.url}</loc><lastmod>${new Date(p.at).toISOString()}</lastmod></url>`).join("")}</urlset>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" } });
}
