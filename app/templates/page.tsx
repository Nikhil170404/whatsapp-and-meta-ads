import type { Metadata } from "next";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { TemplateGallery } from "@/components/store-admin/TemplateGallery";
import { SITE_TEMPLATES } from "@/lib/site/templates";

export const metadata: Metadata = {
  title: "Website templates for shops, food and services",
  description: `${SITE_TEMPLATES.length} online store templates for grocery, clothing, restaurants, salons, classes and more. Edit by clicking and dragging.`,
  alternates: { canonical: "https://www.replykaro.in/templates" },
};

export default function TemplatesPage() {
  return <div className="bg-lp-ground pt-16 text-lp-ink"><main className="mx-auto max-w-[1400px] space-y-8 px-5 py-12 sm:px-8 lg:px-14"><h1 className="text-[clamp(2.25rem,4.4vw,4rem)] font-semibold leading-[1.04] tracking-[-0.035em]">Templates for your kind of business</h1><TemplateGallery canUse={false} /></main><LandingFooter /></div>;
}
