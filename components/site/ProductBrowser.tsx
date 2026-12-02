"use client";

import Link from "next/link";
import { useState } from "react";
import { ImageIcon, Search } from "lucide-react";
import { AddToCart } from "@/components/shop/cart";
import { formatMoney, type Currency } from "@/lib/store/money";
import type { Product } from "@/lib/store/types";

export interface BrowserProps { title: React.ReactNode; products: Product[]; currency: Currency; base: string; layout: string; search: string; filter: string; category: string }

export function ProductBrowser({ title, products, currency, base, layout, search, filter, category }: BrowserProps) {
  const [query, setQuery] = useState("");
  const [chosen, setChosen] = useState("");
  const only = category.trim().toLowerCase();
  const pool = only ? products.filter((p) => p.category?.toLowerCase() === only) : products;
  const categories = [...new Set(pool.map((p) => p.category).filter((c): c is string => !!c))].sort();
  const q = query.trim().toLowerCase();
  const shown = pool.filter((p) => (!chosen || p.category === chosen) && (!q || `${p.name} ${p.category ?? ""}`.toLowerCase().includes(q)));
  const side = filter === "side" && categories.length > 0;
  const grid = layout === "large" ? `grid grid-cols-2 gap-4 sm:gap-6 ${side ? "" : "lg:grid-cols-3"}`
    : layout === "market" ? `grid grid-cols-2 gap-3 sm:grid-cols-3 ${side ? "lg:grid-cols-4" : "lg:grid-cols-5"}`
    : `grid grid-cols-2 gap-4 md:grid-cols-3 ${side ? "" : "lg:grid-cols-4"}`;
  const chip = (on: boolean) => `min-h-10 shrink-0 rounded-full px-4 text-left text-sm font-medium md:rounded-lg ${on ? "bg-[var(--shop-accent)] text-[var(--shop-on-accent)]" : "bg-[var(--shop-card)]"}`;

  const card = (p: Product) => {
    const off = p.compare_at_price && p.compare_at_price > p.price ? Math.round((1 - p.price / p.compare_at_price) * 100) : 0;
    const price = <p className="mt-1 flex flex-wrap items-baseline gap-x-2 text-sm tabular-nums sm:text-base"><span className="font-semibold">{formatMoney(p.price, currency)}</span>{off > 0 && <><s className="text-xs text-[var(--shop-soft)] sm:text-sm">{formatMoney(p.compare_at_price!, currency)}</s><span className="text-xs font-semibold sm:text-sm">{off}% off</span></>}</p>;
    // Sample products in a template preview have no page of their own.
    const Open = ({ children, className }: { children: React.ReactNode; className?: string }) => (p.slug ? <Link href={`${base}/p/${p.slug}`} className={className}>{children}</Link> : <div className={className}>{children}</div>);
    // No photo yet: a quiet placeholder that looks intentional.
    const picture = (cls: string) => p.image_url
      ? <img src={p.image_url} alt={p.name} loading="lazy" className={`${cls} object-cover`} />
      : <div aria-hidden className={`${cls} flex items-center justify-center bg-[var(--shop-ink)]/[0.06]`}><ImageIcon className="h-7 w-7 text-[var(--shop-soft)] opacity-60" strokeWidth={1.25} /></div>;
    const buy = (compact: boolean) => <AddToCart compact={compact} product={{ id: p.id, name: p.name, price: p.price, image: p.image_url, stock: p.stock, options: p.options }} />;
    if (layout === "menu") return (
      <li key={p.id} className="flex items-start justify-between gap-4 border-b border-[var(--shop-ink)]/10 py-4">
        <Open className="min-w-0 flex-1"><h4 className="font-semibold leading-snug">{p.name}</h4>{price}{p.description && <p className="mt-1 line-clamp-2 text-sm text-[var(--shop-soft)]">{p.description}</p>}</Open>
        <div className="flex w-28 shrink-0 flex-col items-stretch">
          {p.image_url && <Open>{picture("aspect-square w-28 rounded-xl")}</Open>}
          <div className={p.image_url ? "-mt-5 px-2" : ""}>{buy(true)}</div>
        </div>
      </li>
    );
    return (
      <li key={p.id} className="flex flex-col overflow-hidden rounded-xl bg-[var(--shop-card)]">
        <Open className="flex-1">{picture(`w-full ${!p.image_url ? "aspect-[4/3]" : layout === "large" ? "aspect-[4/5]" : "aspect-square"}`)}<div className="px-3 pt-3"><h3 className="line-clamp-2 text-sm font-medium leading-snug sm:text-base">{p.name}</h3>{price}</div></Open>
        <div className="p-3">{buy(true)}</div>
      </li>
    );
  };

  const groups = layout === "menu" && !chosen ? [...categories, ""].map((c) => [c, shown.filter((p) => (p.category ?? "") === c)] as const).filter(([, l]) => l.length) : [["", shown] as const];

  return (
    <section id="products" className="scroll-mt-4">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
        {search === "yes" && <label className="relative block w-full sm:w-72"><Search aria-hidden className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--shop-soft)]" /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search ${pool.length} items`} aria-label="Search products" className="min-h-11 w-full rounded-full border border-[var(--shop-ink)]/15 bg-[var(--shop-card)] pl-10 pr-4" /></label>}
      </div>
      <div className={side ? "md:grid md:grid-cols-[200px_minmax(0,1fr)] md:gap-6" : ""}>
        {filter !== "none" && categories.length > 0 && (
          <div role="group" aria-label="Categories" className={`sticky top-[var(--shop-header,0px)] z-20 -mx-4 mb-3 flex gap-2 overflow-x-auto bg-[var(--shop-bg)] px-4 py-2 [scrollbar-width:none] sm:mx-0 sm:px-0 ${side ? "md:static md:mb-0 md:flex-col md:self-start" : ""}`}>
            {["", ...categories].map((c) => <button type="button" key={c} aria-pressed={chosen === c} onClick={() => setChosen(c)} className={chip(chosen === c)}>{c || "All"}</button>)}
          </div>
        )}
        <div className="space-y-8">
          {shown.length === 0 ? <p className="py-10 text-[var(--shop-soft)]">{q ? "Nothing matches your search" : "No products here yet"}</p> : groups.map(([name, items]) => (
            <div key={name || "all"}>
              {name && <h3 className="mb-3 text-lg font-semibold">{name}</h3>}
              <ul className={layout === "menu" ? "grid md:grid-cols-2 md:gap-x-10" : grid}>{items.map(card)}</ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
