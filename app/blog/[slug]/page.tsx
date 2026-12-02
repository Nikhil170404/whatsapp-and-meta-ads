import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { safeJson } from "@/lib/store/seo";
import { ARTICLES, findArticle, minutes } from "@/lib/store-blog";

export const dynamicParams = false;
export const generateStaticParams = () => ARTICLES.map((a) => ({ slug: a.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const a = findArticle((await params).slug);
  if (!a) return {};
  const url = `https://www.replykaro.in/blog/${a.slug}`;
  return { title: a.title, description: a.description, alternates: { canonical: url }, openGraph: { type: "article", url, title: a.title, description: a.description, publishedTime: a.date, images: [a.picture] }, twitter: { card: "summary_large_image", title: a.title, description: a.description, images: [a.picture] } };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const a = findArticle((await params).slug);
  if (!a) notFound();
  const url = `https://www.replykaro.in/blog/${a.slug}`;
  const ld = { "@context": "https://schema.org", "@graph": [
    { "@type": "BlogPosting", headline: a.title, description: a.description, datePublished: a.date, image: `https://www.replykaro.in${a.picture}`, mainEntityOfPage: url, author: { "@type": "Organization", name: "ReplyKaro" }, publisher: { "@type": "Organization", name: "ReplyKaro", logo: { "@type": "ImageObject", url: "https://www.replykaro.in/logo.png" } } },
    { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Guides", item: "https://www.replykaro.in/blog" }, { "@type": "ListItem", position: 2, name: a.title, item: url }] },
  ] };
  return (
    <div className="bg-lp-ground pt-16 text-lp-ink">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson(ld) }} />
      <article className="mx-auto max-w-3xl px-5 py-10 sm:px-8">
        <Link href="/blog" className="text-base font-semibold underline">All guides</Link>
        <h1 className="mt-4 text-balance text-[clamp(2rem,4vw,3rem)] font-semibold leading-[1.1] tracking-[-0.03em]">{a.title}</h1>
        <p className="mt-3 text-base text-lp-soft">{new Date(a.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })} · {minutes(a)} minute read</p>
        <img src={a.picture} alt="" fetchPriority="high" className="mt-6 aspect-[2/1] w-full object-cover" />
        <p className="mt-8 text-xl leading-relaxed">{a.intro}</p>
        {a.sections.map((s) => (
          <section key={s.h} className="mt-8 text-lg leading-relaxed">
            <h2 className="text-2xl font-semibold tracking-tight">{s.h}</h2>
            {s.p?.map((p) => <p key={p} className="mt-3">{p}</p>)}
            {s.list && <ul className="mt-3 list-disc space-y-2 pl-6">{s.list.map((i) => <li key={i}>{i}</li>)}</ul>}
          </section>
        ))}
        <aside className="mt-12 bg-lp-dark p-6 text-white sm:p-8">
          <p className="text-2xl font-semibold">Try it with your own products</p>
          <p className="mt-2 text-lg text-white/80">Start free. No card needed and no commission on your sales.</p>
          <div className="mt-5 flex flex-wrap gap-4"><Link href="/signin" className="inline-flex min-h-12 items-center bg-lp-accent px-6 font-semibold text-lp-ink">Open my store</Link><Link href="/templates" className="inline-flex min-h-12 items-center font-semibold underline">See templates</Link></div>
        </aside>
        <nav aria-label="More guides" className="mt-10"><h2 className="text-xl font-semibold">Read next</h2><ul className="mt-3 space-y-2 text-lg">{ARTICLES.filter((x) => x.slug !== a.slug).slice(0, 3).map((x) => <li key={x.slug}><Link href={`/blog/${x.slug}`} className="underline">{x.title}</Link></li>)}</ul></nav>
      </article>
      <LandingFooter />
    </div>
  );
}
