import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { LanguagePicker, WordsProvider } from "@/components/shop/words";
import { LANGUAGES, pickLanguage } from "@/lib/store/i18n";
import Link from "next/link";
import type { Metadata } from "next";
import { CartProvider } from "@/components/shop/cart";
import { getPublicStore, listOffers, listPages, shopBase, userPlan } from "@/lib/store/data";
import { fillText, siteValues } from "@/lib/site/fill";
import { safeLink } from "@/lib/site/blocks";
import { offerLine } from "@/lib/store/offers";
import { safeCss } from "@/lib/store/css";
import { shopFontClasses } from "@/lib/store/fonts";
import { ShopHeader } from "@/components/site/ShopHeader";
import { storeLimits } from "@/lib/store/limits";
import { PLATFORM_URL, storeDescription, storeTitle, storeUrl } from "@/lib/store/seo";
import { storeVars, themeFor } from "@/lib/store/themes";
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
  const theme = themeFor(store.theme, store.accent_color, store.bg_color, store.ink_color);
  const vars = storeVars(store) as React.CSSProperties;
  const badge = !storeLimits(await userPlan(store.user_id)).hideBadge;
  const base = shopBase(slug);
  const [pages, offers] = await Promise.all([listPages(store.id), listOffers(store.id)]);
  const values = siteValues(store);
  const inside = (link: string) => (link.startsWith("/") || link.startsWith("#") ? `${base}${link.startsWith("#") ? "/" : ""}${link}` || "/" : link);
  const menu = [
    ...(store.menu ?? []).filter((m) => safeLink(m.link)).map((m) => ({ label: m.label, href: inside(m.link) })),
    ...pages.filter((p) => p.show_in_menu).map((p) => ({ label: fillText(p.title, values), href: `${base}/page/${p.slug}` })),
  ];
  const offer = offerLine(offers, store.currency);
  const lang = pickLanguage((await cookies()).get("shop_lang")?.value, store.language);
  const { words, rtl } = LANGUAGES[lang];
  return (
    <div data-storefront lang={lang} dir={rtl ? "rtl" : "ltr"} data-motion={store.motion} data-font={store.font} data-corners={store.corners} style={vars} className={`${shopFontClasses} min-h-screen overflow-x-clip bg-[var(--shop-bg)] text-[var(--shop-ink)]`}>
      {store.custom_css && safeCss(store.custom_css) && <style dangerouslySetInnerHTML={{ __html: store.custom_css }} />}
      <WordsProvider words={words}>
      <CartProvider shop={{ slug, name: store.name, currency: store.currency, shippingFee: store.shipping_fee, freeOver: store.free_shipping_over, methods: paymentMethods(store), accent: theme.accent }}>
        {offer && <p className="bg-[var(--shop-accent)] px-4 py-2 text-center text-sm font-semibold text-[var(--shop-on-accent)]">{fillText(offer, values)}</p>}
        <ShopHeader style={store.header_style} name={store.name} logo={store.logo_url} home={base || "/"} whatsapp={store.whatsapp_number} chatWord={words.chat} />
        {menu.length > 0 && <nav aria-label="Store menu" className="mx-auto flex max-w-6xl gap-6 overflow-x-auto px-4 py-2 text-sm font-medium [scrollbar-width:none] sm:px-5">{menu.map((m, n) => <a key={n} href={m.href} className="flex min-h-9 shrink-0 items-center text-[var(--shop-soft)] hover:text-[var(--shop-ink)]">{m.label}</a>)}</nav>}
        <main className="mx-auto max-w-6xl px-4 pb-28 sm:px-5">{children}</main>
        <footer className="mx-auto max-w-6xl space-y-1 px-5 pb-28 pt-8 text-sm text-[var(--shop-soft)]">
          <p className="pb-2"><LanguagePicker current={lang} /></p>
          <p>© {new Date().getFullYear()} {store.name}{store.city ? `, ${store.city}` : ""}{store.contact_email ? ` · ${store.contact_email}` : ""}</p>
          {/* nofollow: template credit links must not be used to pass search ranking */}
          {badge && <p><a href={PLATFORM_URL} rel="nofollow" className="underline">Online store by ReplyKaro</a></p>}
        </footer>
      </CartProvider>
      </WordsProvider>
    </div>
  );
}
