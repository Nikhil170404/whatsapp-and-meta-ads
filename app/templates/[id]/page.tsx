import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SitePage } from "@/components/site/SitePage";
import { findTemplate, SITE_TEMPLATES } from "@/lib/site/templates";
import { shopFontClasses } from "@/lib/store/fonts";
import { shopVars } from "@/lib/store/themes";
import type { Product } from "@/lib/store/types";

export const generateStaticParams = () => SITE_TEMPLATES.map((t) => ({ id: t.id }));

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const t = findTemplate((await params).id);
  return { title: t ? `${t.name} template` : "Template", robots: { index: false } };
}

export default async function TemplatePreview({ params }: { params: Promise<{ id: string }> }) {
  const t = findTemplate((await params).id);
  if (!t) notFound();
  const products = t.sample.map((s, i) => ({ id: `sample-${i}`, slug: "", name: s.name, category: s.category, price: s.price, compare_at_price: t.layout === "grid" && i % 2 === 0 ? Math.round((s.price * 1.25) / 100) * 100 : null, stock: null, image_url: null, description: null, options: [] }) as unknown as Product);
  return (
    <div data-storefront data-motion="gentle" data-font={t.font} data-corners={t.corners} style={shopVars(t.theme, t.accent) as React.CSSProperties} className={`${shopFontClasses} min-h-screen overflow-x-clip bg-[var(--shop-bg)] text-[var(--shop-ink)]`}>
      <div className="flex items-center justify-between gap-3 bg-slate-900 px-4 py-2 text-sm text-white"><p className="truncate">{t.name} preview</p><div className="flex shrink-0 gap-4 font-semibold underline"><Link href="/templates" className="py-1">All templates</Link><Link href="/signin" className="py-1">Use it</Link></div></div>
      <header className="sticky top-0 z-30 flex h-16 items-center bg-[var(--shop-bg)] px-4 sm:px-5"><p className="mx-auto w-full max-w-6xl text-lg font-semibold">Your business</p></header>
      <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-5"><SitePage values={{ business: "Your business", city: "Your city", phone: "+919876543210", email: "you@example.com" }} data={t.data} meta={{ products, currency: "INR", base: `/templates/${t.id}` }} /></div>
    </div>
  );
}
