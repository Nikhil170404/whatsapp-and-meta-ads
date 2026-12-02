import type { Metadata } from "next";
import Link from "next/link";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { ARTICLES, minutes } from "@/lib/store-blog";

export const metadata: Metadata = {
  title: "Guides for selling online",
  description: "Plain guides for small businesses: starting an online store, taking WhatsApp orders, payments, product photos and search.",
  alternates: { canonical: "https://www.replykaro.in/blog" },
};

export default function BlogPage() {
  return (
    <div className="bg-lp-ground pt-16 text-lp-ink">
      <main className="mx-auto max-w-[1200px] px-5 py-12 sm:px-8">
        <h1 className="max-w-[18ch] text-[clamp(2.25rem,4.4vw,4rem)] font-semibold leading-[1.04] tracking-[-0.035em]">Guides for selling online</h1>
        <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {ARTICLES.map((a) => (
            <li key={a.slug}>
              <Link href={`/blog/${a.slug}`} className="group block">
                <img src={a.picture} alt="" loading="lazy" className="aspect-[3/2] w-full object-cover" />
                <h2 className="mt-4 text-xl font-semibold leading-snug group-hover:underline">{a.title}</h2>
                <p className="mt-2 text-base text-lp-soft">{a.description}</p>
                <p className="mt-2 text-sm text-lp-soft">{minutes(a)} minute read</p>
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <LandingFooter />
    </div>
  );
}
