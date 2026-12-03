import Link from "next/link";
import { SitePage } from "@/components/site/SitePage";
import { siteValues } from "@/lib/site/fill";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/shop/cart";
import { getPublicStore, listShopProducts, shopBase } from "@/lib/store/data";
import { formatMoney } from "@/lib/store/money";
import { safeJson, storeJsonLd } from "@/lib/store/seo";
import type { Product } from "@/lib/store/types";

export default async function ShopPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ category?: string }> }) {
  const { slug } = await params;
  const store = await getPublicStore(slug);
  if (!store) notFound();
  const all = await listShopProducts(store.id);
  const categories = [...new Set(all.map((p) => p.category).filter((c): c is string => !!c))].sort();
  const { category } = await searchParams;
  const products = category ? all.filter((p) => p.category === category) : all;
  const base = shopBase(slug);
  if (store.home_blocks) return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson(storeJsonLd(store)) }} />
      <SitePage values={siteValues(store)} data={store.home_blocks} meta={{ products: all, currency: store.currency, base }} />
    </>
  );
  const side = store.category_nav === "side" && categories.length > 0;
  const menu = store.layout === "menu";
  const grid = menu ? "grid gap-3 md:grid-cols-2" : store.layout === "showcase" ? `grid grid-cols-2 gap-4 sm:gap-6 ${side ? "" : "lg:grid-cols-3"}` : `grid grid-cols-2 gap-4 md:grid-cols-3 ${side ? "" : "lg:grid-cols-4"}`;
  const chip = (on: boolean) => `shrink-0 rounded-lg px-4 py-2 text-sm font-medium ${on ? "bg-[var(--shop-accent)] text-[var(--shop-on-accent)]" : "bg-[var(--shop-card)]"}`;

  const price = (p: Product) => (
    <p className="mt-1 tabular-nums"><span className="font-semibold">{formatMoney(p.price, store.currency)}</span>{p.compare_at_price && p.compare_at_price > p.price ? <s className="ml-2 text-sm text-[var(--shop-soft)]">{formatMoney(p.compare_at_price, store.currency)}</s> : null}</p>
  );
  const picture = (p: Product, cls: string) => p.image_url
    ? <img src={p.image_url} alt={p.name} loading="lazy" className={`${cls} object-cover`} />
    : <div className={`${cls.replace(/aspect-\S+/, "aspect-[4/3]")} flex items-center justify-center text-3xl font-semibold text-[var(--shop-soft)]`} aria-hidden>{p.name.charAt(0)}</div>;
  const buy = (p: Product) => <AddToCart product={{ id: p.id, name: p.name, price: p.price, image: p.image_url, stock: p.stock, options: p.options }} />;

  const blocks: Record<string, React.ReactNode> = {
    banner: store.banner_url ? <img key="banner" src={store.banner_url} alt="" className="aspect-[3/1] w-full rounded-2xl object-cover" /> : null,
    headline: <h1 key="headline" className="max-w-2xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{store.tagline || `Shop ${store.name}`}</h1>,
    about: store.about ? <section key="about" className="max-w-2xl"><h2 className="text-2xl font-semibold">About {store.name}</h2><p className="mt-3 whitespace-pre-line leading-relaxed text-[var(--shop-soft)]">{store.about}</p></section> : null,
    products: (
      <div key="products" className={side ? "md:grid md:grid-cols-[200px_minmax(0,1fr)] md:gap-8" : ""}>
        {categories.length > 0 && (
          <nav aria-label="Categories" className={`mb-4 flex gap-2 overflow-x-auto pb-1 ${side ? "md:mb-0 md:flex-col md:self-start" : ""}`}>
            <Link href={base || "/"} className={chip(!category)}>All</Link>
            {categories.map((c) => <Link key={c} href={`${base || "/"}?category=${encodeURIComponent(c)}`} className={chip(category === c)}>{c}</Link>)}
          </nav>
        )}
        {products.length === 0 ? <p className="py-12 text-[var(--shop-soft)]">No products here yet</p> : (
          <ul className={grid}>
            {products.map((p) => menu ? (
              <li key={p.id} className="flex gap-4 rounded-2xl bg-[var(--shop-card)] p-3">
                {picture(p, "h-24 w-24 shrink-0 rounded-lg")}
                <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                  <Link href={`${base}/p/${p.slug}`}><h2 className="line-clamp-2 font-medium">{p.name}</h2>{price(p)}</Link>
                  <div className="max-w-40">{buy(p)}</div>
                </div>
              </li>
            ) : (
              <li key={p.id} className="flex flex-col overflow-hidden rounded-2xl bg-[var(--shop-card)]">
                <Link href={`${base}/p/${p.slug}`} className="flex-1">
                  {picture(p, `w-full ${store.layout === "showcase" ? "aspect-[4/5]" : "aspect-square"}`)}
                  <div className="p-3"><h2 className="line-clamp-2 font-medium">{p.name}</h2>{price(p)}</div>
                </Link>
                <div className="p-3 pt-0">{buy(p)}</div>
              </li>
            ))}
          </ul>
        )}
      </div>
    ),
  };

  return (
    <div className="space-y-10 pt-2">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson(storeJsonLd(store)) }} />
      {store.sections.map((s) => blocks[s])}
    </div>
  );
}
