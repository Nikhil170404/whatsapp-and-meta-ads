"use client";

import { useState } from "react";
import { input, ghost } from "./ui";

export interface Pick { id: string; name: string; category: string | null }

export const matching = <T extends { name: string; category: string | null }>(list: T[], query: string, category: string) => {
  const q = query.trim().toLowerCase();
  return list.filter((p) => (!category || p.category === category) && (!q || `${p.name} ${p.category ?? ""}`.toLowerCase().includes(q)));
};

/** Search, filter by category, then tick one, several or everything shown. */
export function ProductPicker({ products, chosen, onChange }: { products: Pick[]; chosen: string[]; onChange: (ids: string[]) => void }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const categories = [...new Set(products.map((p) => p.category).filter((c): c is string => !!c))].sort();
  const shown = matching(products, q, cat);
  const set = new Set(chosen);
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <input type="search" aria-label="Find a product" placeholder="Find a product" value={q} onChange={(e) => setQ(e.target.value)} className={`${input} !mt-0 min-w-0 flex-1`} />
        {categories.length > 0 && <select aria-label="Category" value={cat} onChange={(e) => setCat(e.target.value)} className={`${input} !mt-0 !w-auto`}><option value="">All categories</option>{categories.map((c) => <option key={c}>{c}</option>)}</select>}
      </div>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <button type="button" className={ghost} onClick={() => onChange([...new Set([...chosen, ...shown.map((p) => p.id)])])}>Select all {shown.length} shown</button>
        <button type="button" className={ghost} onClick={() => onChange([])}>Clear</button>
        <span className="font-semibold">{chosen.length} selected</span>
      </div>
      <ul className="max-h-64 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200">
        {shown.map((p) => <li key={p.id}><label className="flex min-h-11 items-center gap-3 px-3 text-sm"><input type="checkbox" checked={set.has(p.id)} onChange={(e) => onChange(e.target.checked ? [...chosen, p.id] : chosen.filter((x) => x !== p.id))} /><span className="min-w-0 flex-1 truncate">{p.name}</span><span className="text-slate-500">{p.category}</span></label></li>)}
        {!shown.length && <li className="p-3 text-sm text-slate-500">Nothing matches</li>}
      </ul>
    </div>
  );
}
