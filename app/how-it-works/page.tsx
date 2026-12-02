import type { Metadata } from "next";
import Link from "next/link";
import { EasySteps } from "@/components/landing/EasySteps";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { FAQS } from "@/lib/landing-faqs";
import { safeJson } from "@/lib/store/seo";

export const metadata: Metadata = {
  title: "How it works: open your online store step by step",
  description: "A simple tutorial: create your website, add products, edit by clicking and dragging, get paid and share your link.",
  alternates: { canonical: "https://www.replykaro.in/how-it-works" },
};

const TUTORIAL: [string, string[]][] = [
  ["Create your website", ["Press Start free and enter your email", "Type the 6-digit code we send you", "Enter your business name, kind of business, city and WhatsApp number", "Press Create my website"]],
  ["Add products", ["Open My store, then Products", "Press Add product and enter a name and price", "Drop a photo on the photo box", "For sizes, type them with commas, like S, M, L"]],
  ["Change the design", ["Open Page builder", "Click any words and type over them", "Drag a block from the left onto the page", "Press Save draft to keep it private, or Publish to show it"]],
  ["Turn on payments", ["Open Payments and domain", "Keep cash on delivery on, or add your payment link", "To take UPI and cards, enter your Razorpay keys", "Place a small test order yourself"]],
  ["Share and manage orders", ["Press Share on WhatsApp on your store page", "Open Orders to confirm, ship and mark paid", "Watch your sales on the Overview"]],
];

export default function HowItWorksPage() {
  const ld = { "@context": "https://schema.org", "@type": "HowTo", name: "Open an online store with ReplyKaro", step: TUTORIAL.map(([name, steps], i) => ({ "@type": "HowToStep", position: i + 1, name, text: steps.join(". ") })) };
  return (
    <div className="bg-lp-ground pt-16 text-lp-ink">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson(ld) }} />
      <main className="mx-auto max-w-[1200px] px-5 py-12 sm:px-8">
        <h1 className="max-w-[18ch] text-[clamp(2.25rem,4.4vw,4rem)] font-semibold leading-[1.04] tracking-[-0.035em]">Your store in four easy steps</h1>
        <div className="mt-10"><EasySteps /></div>
        <h2 className="mt-20 text-3xl font-semibold tracking-tight">Full tutorial</h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-2">{TUTORIAL.map(([title, steps], i) => <li key={title} className="bg-lp-field p-6"><h3 className="text-xl font-semibold">{i + 1}. {title}</h3><ol className="mt-3 list-decimal space-y-1.5 pl-5 text-lg text-lp-soft">{steps.map((s) => <li key={s}>{s}</li>)}</ol></li>)}</ol>
        <h2 className="mt-20 text-3xl font-semibold tracking-tight">Questions</h2>
        <div className="mt-6 max-w-3xl space-y-2">{FAQS.map((f) => <details key={f.q} className="bg-lp-field p-5 text-lg"><summary className="cursor-pointer font-semibold">{f.q}</summary><p className="mt-2 text-lp-soft">{f.a}</p></details>)}</div>
        <Link href="/signin" className="mt-12 inline-flex min-h-12 items-center bg-lp-accent px-7 text-base font-semibold">Start free</Link>
      </main>
      <LandingFooter />
    </div>
  );
}
