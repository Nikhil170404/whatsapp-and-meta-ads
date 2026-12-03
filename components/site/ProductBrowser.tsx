"use client";

import Link from "next/link";
import { useState } from "react";
import { ImageIcon, Search } from "lucide-react";
import { AddToCart } from "@/components/shop/cart";
import { useWords } from "@/components/shop/words";
import { formatMoney, type Currency } from "@/lib/store/money";
import type { Product } from "@/lib/store/types";
import { SAMPLE_ICONS } from "./sampleIcons";

export interface BrowserProps { title: React.ReactNode; products: Product[]; currency: Currency; base: string; layout: string; search: string; filter: string; category: string }
type Sampled = Product & { sample?: [template: string, index: number] };

const GRIDS: Record<string, (side: boolean) => string> = {
  grid: (s) => `grid grid-cols-2 gap-4 md:grid-cols-3 ${s ? "" : "lg:grid-cols-4"}`,
  large: (s) => `grid grid-cols-2 gap-4 sm:gap-6 ${s ? "" : "lg:grid-cols-3"}`,
  market: (s) => `grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 ${s ? "lg:grid-cols-4" : "lg:grid-cols-5"}`,
  menu: () => "grid md:grid-cols-2 md:gap-x-10",
  rows: () => "grid gap-3 md:grid-cols-2",
  overlay: (s) => `grid grid-cols-2 gap-2 sm:gap-4 ${s ? "" : "lg:grid-cols-4"}`,
  rail: () => "-mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-3 sm:mx-0 sm:px-0",
  bento: () => "grid grid-cols-2 gap-3 md:grid-cols-4 [&>li:first-child]:col-span-2 md:[&>li:first-child]:row-span-2",
  circle: (s) => `grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 ${s ? "" : "lg:grid-cols-4"}`,
  frame: (s) => `grid grid-cols-1 gap-8 min-[440px]:grid-cols-2 ${s ? "" : "lg:grid-cols-3"}`,
  table: () => "divide-y divide-[var(--shop-ink)]/15 border-y border-[var(--shop-ink)]/15",
};

export function ProductBrowser({ title, products, currency, base, layout, search, filter, category }: BrowserProps) {
  const w = useWords();
  const [query, setQuery] = useState("");
  const [chosen, setChosen] = useState("");
  const only = category.trim().toLowerCase();
  const pool = only ? products.filter((p) => p.category?.toLowerCase() === only) : products;
  const categories = [...new Set(pool.map((p) => p.category).filter((c): c is string => !!c))].sort();
  const q = query.trim().toLowerCase();
  const shown = pool.filter((p) => (!chosen || p.category === chosen) && (!q || `${p.name} ${p.category ?? ""}`.toLowerCase().includes(q)));
  const side = filter === "side" && categories.length > 0;
  const kind = GRIDS[layout] ? layout : "grid";

  const card = (p: Sampled, i: number) => {
    const off = p.compare_at_price && p.compare_at_price > p.price ? Math.round((1 - p.price / p.compare_at_price) * 100) : 0;
    const price = <p className="mt-1 flex flex-wrap items-baseline gap-x-2 text-sm tabular-nums sm:text-base"><span className="font-semibold">{formatMoney(p.price, currency)}</span>{off > 0 && <><s className="text-xs opacity-65 sm:text-sm">{formatMoney(p.compare_at_price!, currency)}</s><span className="text-xs font-semibold sm:text-sm">{off}% off</span></>}</p>;
    // Sample products in a template preview have no page of their own.
    const Open = ({ children, className }: { children: React.ReactNode; className?: string }) => (p.slug ? <Link href={`${base}/p/${p.slug}`} className={className}>{children}</Link> : <div className={className}>{children}</div>);
    const Drawing = p.sample ? SAMPLE_ICONS[p.sample[0]]?.[p.sample[1] % 4] : undefined;
    // No photo yet: a tinted tile with a drawing (previews) or a quiet placeholder (real shops).
    const picture = (cls: string) => p.image_url
      ? <img src={p.image_url} alt={p.name} loading="lazy" className={`${cls} object-cover`} />
      : <div aria-hidden className={`${cls} flex items-center justify-center`} style={{ background: `color-mix(in srgb, var(--shop-accent) ${8 + (i % 3) * 6}%, var(--shop-card))` }}>{Drawing ? <Drawing className="h-2/5 max-h-20 w-2/5 max-w-20 text-[var(--shop-ink)] opacity-70" strokeWidth={1} /> : <ImageIcon className="h-7 w-7 text-[var(--shop-soft)] opacity-60" strokeWidth={1.25} />}</div>;
    const buy = <AddToCart compact product={{ id: p.id, name: p.name, price: p.price, image: p.image_url, stock: p.stock, options: p.options }} />;
    const name = (cls = "text-sm sm:text-base") => <h3 className={`line-clamp-2 font-medium leading-snug ${cls}`}>{p.name}</h3>;

    if (kind === "menu") return (
      <li key={p.id} className="flex items-start justify-between gap-4 border-b border-[var(--shop-ink)]/10 py-4">
        <Open className="min-w-0 flex-1">{name("text-base font-semibold")}{price}{p.description && <p className="mt-1 line-clamp-2 text-sm text-[var(--shop-soft)]">{p.description}</p>}</Open>
        <div className="flex w-28 shrink-0 flex-col">
          {(p.image_url || Drawing) && <Open>{picture("aspect-square w-28 rounded-xl")}</Open>}
          <div className={p.image_url || Drawing ? "-mt-5 px-2" : ""}>{buy}</div>
        </div>
      </li>
    );
    if (kind === "rows") return (
      <li key={p.id} className="flex gap-3 rounded-2xl bg-[var(--shop-card)] p-2.5">
        <Open className="shrink-0">{picture("h-28 w-28 rounded-xl")}</Open>
        <div className="flex min-w-0 flex-1 flex-col justify-between py-1"><Open>{name()}{price}</Open><div className="w-28 self-end">{buy}</div></div>
      </li>
    );
    if (kind === "table") return (
      <li key={p.id} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 py-4 sm:grid-cols-[64px_1fr_auto_120px]">
        <span className="hidden sm:block">{picture("h-16 w-16 rounded-lg")}</span>
        <Open>{name("text-base sm:text-lg")}<p className="text-sm text-[var(--shop-soft)]">{p.category}</p></Open>
        <div className="text-right">{price}</div>
        <div className="col-span-2 sm:col-span-1">{buy}</div>
      </li>
    );
    if (kind === "overlay") return (
      <li key={p.id} className="flex flex-col gap-2">
        <Open className="relative block overflow-hidden rounded-xl">{picture("aspect-[3/4] w-full")}<div className="absolute inset-x-0 bottom-0 bg-[var(--shop-bg)]/92 px-3 py-2 backdrop-blur-sm">{name("text-sm")}{price}</div></Open>
        {buy}
      </li>
    );
    if (kind === "circle") return (
      <li key={p.id} className="flex flex-col items-center gap-2 text-center">
        <Open className="w-full">{picture("mx-auto aspect-square w-full max-w-52 rounded-full")}<div className="mt-3 flex flex-col items-center">{name()}{price}</div></Open>
        <div className="mt-auto w-28">{buy}</div>
      </li>
    );
    if (kind === "frame") return (
      <li key={p.id} className="flex flex-col border border-[var(--shop-ink)]/20 p-3">
        <Open className="flex-1">{picture("aspect-[4/5] w-full")}<div className="mt-3 flex flex-col items-center text-center">{name("text-lg")}{price}</div></Open>
        <div className="mx-auto mt-3 w-36">{buy}</div>
      </li>
    );
    const shape = !p.image_url && !Drawing ? "aspect-[4/3]" : kind === "large" ? "aspect-[4/5]" : kind === "bento" && i === 0 ? "aspect-square md:aspect-auto md:min-h-0 md:flex-1" : "aspect-square";
    return (
      <li key={p.id} className={`flex flex-col overflow-hidden rounded-xl ${kind === "large" ? "" : kind === "market" ? "border border-[var(--shop-ink)]/12" : "bg-[var(--shop-card)]"} ${kind === "rail" ? "w-[68%] shrink-0 snap-start sm:w-64" : ""}`}>
        <Open className="flex flex-1 flex-col">{picture(`w-full ${shape} ${kind === "large" ? "rounded-xl" : ""}`)}<div className={kind === "large" ? "pt-3" : "px-3 pt-3"}>{name(kind === "market" ? "text-sm" : "text-sm sm:text-base")}{price}</div></Open>
        <div className={kind === "large" ? "pt-3" : "p-3"}>{buy}</div>
      </li>
    );
  };

  const groups = kind === "menu" && !chosen ? [...categories, ""].map((c) => [c, shown.filter((p) => (p.category ?? "") === c)] as const).filter(([, l]) => l.length) : [["", shown] as const];

  const chips = () => {
    const sticky = `sticky top-[var(--shop-header,0px)] z-20 -mx-4 mb-4 flex overflow-x-auto bg-[var(--shop-bg)] px-4 [scrollbar-width:none] sm:mx-0 sm:px-0`;
    if (filter === "tabs") return <div role="group" aria-label="Categories" className={`${sticky} gap-6 border-b border-[var(--shop-ink)]/15`}>{["", ...categories].map((c) => <button type="button" key={c} aria-pressed={chosen === c} onClick={() => setChosen(c)} className={`min-h-12 shrink-0 border-b-2 text-sm font-semibold ${chosen === c ? "border-[var(--shop-accent)]" : "border-transparent text-[var(--shop-soft)]"}`}>{c || w.all}</button>)}</div>;
    if (filter === "circles") return <div role="group" aria-label="Categories" className={`${sticky} gap-4 py-3`}>{["", ...categories].map((c) => <button type="button" key={c} aria-pressed={chosen === c} onClick={() => setChosen(c)} className="flex w-16 shrink-0 flex-col items-center gap-1.5 text-xs font-medium"><span aria-hidden className={`flex h-16 w-16 items-center justify-center rounded-full text-xl font-semibold ${chosen === c ? "bg-[var(--shop-accent)] text-[var(--shop-on-accent)]" : "bg-[var(--shop-card)]"}`}>{(c || w.all).charAt(0)}</span><span className="w-full truncate text-center">{c || w.all}</span></button>)}</div>;
    return <div role="group" aria-label="Categories" className={`${sticky} gap-2 py-2 ${side ? "md:static md:mb-0 md:flex-col md:self-start" : ""}`}>{["", ...categories].map((c) => <button type="button" key={c} aria-pressed={chosen === c} onClick={() => setChosen(c)} className={`min-h-10 shrink-0 rounded-full px-4 text-left text-sm font-medium md:rounded-lg ${chosen === c ? "bg-[var(--shop-accent)] text-[var(--shop-on-accent)]" : "bg-[var(--shop-card)]"}`}>{c || w.all}</button>)}</div>;
  };

  return (
    <section id="products" className="scroll-mt-20">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
        {search === "yes" && <label className="relative block w-full sm:w-72"><Search aria-hidden className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--shop-soft)]" /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={w.search} aria-label={w.search} className="min-h-11 w-full rounded-full border border-[var(--shop-ink)]/15 bg-[var(--shop-card)] pl-10 pr-4" /></label>}
      </div>
      <div className={side ? "md:grid md:grid-cols-[200px_minmax(0,1fr)] md:gap-6" : ""}>
        {filter !== "none" && categories.length > 0 && chips()}
        <div className="min-w-0 space-y-8">
          {shown.length === 0 ? <p className="py-10 text-[var(--shop-soft)]">{q ? "Nothing matches your search" : "No products here yet"}</p> : groups.map(([n, items]) => (
            <div key={n || "all"}>
              {n && <h3 className="mb-1 text-lg font-semibold">{n}</h3>}
              <ul className={GRIDS[kind](side)}>{items.map(card)}</ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
