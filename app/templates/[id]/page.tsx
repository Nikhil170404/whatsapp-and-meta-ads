import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PreviewFrame } from "@/components/site/PreviewFrame";
import { ShopHeader } from "@/components/site/ShopHeader";
import { SitePage } from "@/components/site/SitePage";
import { findTemplate, SITE_TEMPLATES } from "@/lib/site/templates";
import { shopFontClasses } from "@/lib/store/fonts";
import type { Product } from "@/lib/store/types";

export const generateStaticParams = () => SITE_TEMPLATES.map((t) => ({ id: t.id }));

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const t = findTemplate((await params).id);
  return { title: t ? `${t.name} template` : "Template", robots: { index: false } };
}

export default async function TemplatePreview({ params }: { params: Promise<{ id: string }> }) {
  const t = findTemplate((await params).id);
  if (!t) notFound();
  const products = t.sample.map((s, i) => ({ id: `sample-${i}`, slug: "", name: s.name, category: s.category, price: s.price, compare_at_price: ["market", "grid", "bento"].includes(t.cards) && i % 2 === 0 ? Math.round((s.price * 1.25) / 100) * 100 : null, stock: null, image_url: null, description: null, options: [], sample: [t.id, i] }) as unknown as Product);
  return (
    <PreviewFrame name={t.name} colours={t.colours} font={t.font} corners={t.corners} className={shopFontClasses}>
      <ShopHeader style={t.header} name="Your business" logo={null} home="#" whatsapp="919876543210" />
      <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-5">
        <SitePage values={{ business: "Your business", city: "Your city", phone: "+919876543210", email: "you@example.com" }} data={t.data} meta={{ products, currency: "INR", base: `/templates/${t.id}` }} />
      </div>
    </PreviewFrame>
  );
}
