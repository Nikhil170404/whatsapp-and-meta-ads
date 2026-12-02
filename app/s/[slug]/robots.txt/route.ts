import { getPublicStore } from "@/lib/store/data";
import { storeUrl } from "@/lib/store/seo";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const store = await getPublicStore((await params).slug);
  if (!store) return new Response("User-agent: *\nDisallow: /\n", { headers: { "Content-Type": "text/plain" } });
  return new Response(`User-agent: *\nAllow: /\nDisallow: /order/\nSitemap: ${storeUrl(store)}/sitemap.xml\n`, { headers: { "Content-Type": "text/plain" } });
}
