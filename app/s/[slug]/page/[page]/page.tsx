import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SitePage } from "@/components/site/SitePage";
import { fillText, siteValues } from "@/lib/site/fill";
import { getPublicStore, listPages, listShopProducts, shopBase } from "@/lib/store/data";
import { storeUrl } from "@/lib/store/seo";

type Props = { params: Promise<{ slug: string; page: string }> };

async function load({ params }: Props) {
  const { slug, page } = await params;
  const store = await getPublicStore(slug);
  const found = store && (await listPages(store.id)).find((p) => p.slug === page);
  return store && found ? { store, page: found } : null;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const f = await load(props);
  if (!f) return { title: "Page not found", robots: { index: false } };
  const title = `${f.page.title} | ${f.store.name}`, url = `${storeUrl(f.store)}/page/${f.page.slug}`;
  return { title: { absolute: title }, description: f.page.body.slice(0, 170) || `${f.page.title} at ${f.store.name}`, alternates: { canonical: url } };
}

export default async function ShopTextPage(props: Props) {
  const f = await load(props);
  if (!f) notFound();
  if (f.page.blocks) {
    const { slug } = await props.params;
    return <SitePage values={siteValues(f.store)} data={f.page.blocks} meta={{ products: await listShopProducts(f.store.id), currency: f.store.currency, base: shopBase(slug) }} />;
  }
  return <article className="max-w-2xl py-4"><h1 className="text-3xl font-semibold tracking-tight">{fillText(f.page.title, siteValues(f.store))}</h1><div className="mt-5 whitespace-pre-line leading-relaxed text-[var(--shop-soft)]">{fillText(f.page.body, siteValues(f.store))}</div></article>;
}
