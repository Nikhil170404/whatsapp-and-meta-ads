import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { AddToCart } from "@/components/shop/cart";
import { getPublicStore, listOffers, shopBase, storeDb } from "@/lib/store/data";
import { applyOffers } from "@/lib/store/offers";
import { formatMoney } from "@/lib/store/money";
import { productJsonLd, productUrl, safeJson } from "@/lib/store/seo";
import type { Product } from "@/lib/store/types";

type Props = { params: Promise<{ slug: string; product: string }> };

async function load({ params }: Props) {
  const { slug, product } = await params;
  const store = await getPublicStore(slug);
  if (!store) return null;
  const { data } = await storeDb().from("store_products").select("*").eq("store_id", store.id).eq("slug", product).eq("is_active", true).maybeSingle();
  return data ? { slug, store, product: applyOffers([data as Product], await listOffers(store.id))[0] } : null;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const found = await load(props);
  if (!found) return { title: "Product not found", robots: { index: false } };
  const { store, product } = found;
  const title = `${product.name} | ${store.name}`;
  const description = (product.description || `Buy ${product.name} from ${store.name} for ${formatMoney(product.price, store.currency)}.`).slice(0, 170);
  const url = productUrl(store, product);
  return { title: { absolute: title }, description, alternates: { canonical: url }, openGraph: { type: "website", url, title, description, siteName: store.name, images: product.image_url ? [product.image_url] : [] } };
}

export default async function ProductPage(props: Props) {
  const found = await load(props);
  if (!found) notFound();
  const { slug, store, product: p } = found;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson(productJsonLd(store, p)) }} />
      <Link href={shopBase(slug) || "/"} className="inline-block py-2 text-sm font-semibold underline">All products</Link>
      <article className="mt-3 grid gap-8 md:grid-cols-2">
        {p.image_url ? <img src={p.image_url} alt={p.name} className="aspect-square w-full rounded-2xl object-cover" /> : <div className="flex aspect-[4/3] items-center justify-center self-start rounded-2xl bg-[var(--shop-card)] text-6xl font-semibold" aria-hidden>{p.name.charAt(0)}</div>}
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">{p.name}</h1>
          <p className="mt-3 text-2xl tabular-nums"><span className="font-semibold">{formatMoney(p.price, store.currency)}</span>{p.compare_at_price && p.compare_at_price > p.price ? <s className="ml-3 text-lg text-[var(--shop-soft)]">{formatMoney(p.compare_at_price, store.currency)}</s> : null}</p>
          {p.stock !== null && p.stock > 0 && p.stock <= 5 && <p className="mt-2 text-sm font-medium">Only {p.stock} left</p>}
          <div className="mt-6 max-w-sm"><AddToCart product={{ id: p.id, name: p.name, price: p.price, image: p.image_url, stock: p.stock, options: p.options }} /></div>
          {p.description && <p className="mt-8 whitespace-pre-line leading-relaxed text-[var(--shop-soft)]">{p.description}</p>}
        </div>
      </article>
    </>
  );
}
