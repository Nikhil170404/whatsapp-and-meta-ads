import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { CartProvider } from "@/components/shop/cart";
import { getPublicStore, listPages, shopBase, userPlan } from "@/lib/store/data";
import { safeCss } from "@/lib/store/css";
import { shopFontClasses } from "@/lib/store/fonts";
import { storeLimits } from "@/lib/store/limits";
import { PLATFORM_URL, storeDescription, storeTitle, storeUrl } from "@/lib/store/seo";
import { shopVars, themeFor } from "@/lib/store/themes";
import { paymentMethods } from "@/lib/store/types";

type Props = { params: Promise<{ slug: string }>; children: React.ReactNode };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const store = await getPublicStore((await params).slug);
  if (!store) return { title: "Shop not found", robots: { index: false } };
  const title = storeTitle(store), description = storeDescription(store), url = storeUrl(store);
  const images = [store.banner_url || store.logo_url].filter((v): v is string => !!v);
  // Everything the platform sets for its own pages is replaced, so a shop never points search engines at ReplyKaro.
  return {
    metadataBase: new URL(url),
    title: { absolute: title },
    description,
    applicationName: store.name,
    keywords: null,
    authors: [{ name: store.name }],
    manifest: null,
    other: {},
    alternates: { canonical: url },
    icons: { icon: store.logo_url || "/favicon.png" },
    openGraph: { type: "website", url, siteName: store.name, title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
    verification: store.google_verification ? { google: store.google_verification } : undefined,
  };
}

export default async function ShopLayout({ params, children }: Props) {
  const { slug } = await params;
  const store = await getPublicStore(slug);
  if (!store) notFound();
  const theme = themeFor(store.theme, store.accent_color);
  const vars = shopVars(store.theme, store.accent_color) as React.CSSProperties;
  const badge = !storeLimits(await userPlan(store.user_id)).hideBadge;
  const base = shopBase(slug);
  const menu = (await listPages(store.id)).filter((p) => p.show_in_menu);
  return (
    <div data-storefront data-motion={store.motion} data-font={store.font} data-corners={store.corners} style={vars} className={`${shopFontClasses} min-h-screen overflow-x-clip bg-[var(--shop-bg)] text-[var(--shop-ink)]`}>
      {store.custom_css && safeCss(store.custom_css) && <style dangerouslySetInnerHTML={{ __html: store.custom_css }} />}
      <CartProvider shop={{ slug, name: store.name, currency: store.currency, shippingFee: store.shipping_fee, freeOver: store.free_shipping_over, methods: paymentMethods(store), accent: theme.accent }}>
        <header className="sticky top-0 z-30 bg-[var(--shop-bg)]"><div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-5">
          <Link href={base || "/"} className="flex min-w-0 items-center gap-3">
            {store.logo_url && <img src={store.logo_url} alt="" className="h-10 w-10 rounded-lg object-cover" />}
            <span className="line-clamp-2 text-lg font-semibold leading-tight tracking-tight sm:text-xl">{store.name}</span>
          </Link>
          {store.whatsapp_number && <a href={`https://wa.me/${store.whatsapp_number}`} rel="nofollow noopener" target="_blank" className="shrink-0 rounded-lg bg-[var(--shop-card)] px-4 py-2.5 text-sm font-semibold"><span className="sm:hidden">Chat</span><span className="hidden sm:inline">Chat on WhatsApp</span></a>}
        </div></header>
        {menu.length > 0 && <nav aria-label="Pages" className="mx-auto flex max-w-6xl gap-5 overflow-x-auto px-4 pb-3 sm:px-5 text-sm text-[var(--shop-soft)]">{menu.map((p) => <Link key={p.id} href={`${base}/page/${p.slug}`} className="shrink-0 py-1 hover:text-[var(--shop-ink)]">{p.title}</Link>)}</nav>}
        <main className="mx-auto max-w-6xl px-4 pb-28 sm:px-5">{children}</main>
        <footer className="mx-auto max-w-6xl space-y-1 px-5 pb-28 pt-8 text-sm text-[var(--shop-soft)]">
          <p>© {new Date().getFullYear()} {store.name}{store.city ? `, ${store.city}` : ""}{store.contact_email ? ` · ${store.contact_email}` : ""}</p>
          {/* nofollow: template credit links must not be used to pass search ranking */}
          {badge && <p><a href={PLATFORM_URL} rel="nofollow" className="underline">Online store by ReplyKaro</a></p>}
        </footer>
      </CartProvider>
    </div>
  );
}
