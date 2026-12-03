"use client";

import { useState } from "react";
import { formatMoney, fromMinor, type Currency } from "@/lib/store/money";
import type { Product } from "@/lib/store/types";
import { AddMany } from "./AddMany";
import { ImageDrop } from "./ImageDrop";
import { matching } from "./ProductPicker";
import { Field, card, formValues, ghost, primary, useSave } from "./ui";

function Photo({ start }: { start: string }) {
  const [url, setUrl] = useState(start);
  return <ImageDrop label="Photo" name="image_url" value={url} onChange={setUrl} />;
}

export function Products({ products, currency, limit }: { products: Product[]; currency: Currency; limit: number }) {
  const [editing, setEditing] = useState<Product | "new" | null>(products.length ? null : "new");
  const { busy, save } = useSave();
  const [many, setMany] = useState(false);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const categories = [...new Set(products.map((p) => p.category).filter((c): c is string => !!c))].sort();
  const shown = matching(products, q, cat);
  const bulk = async (action: string, value?: string) => { if (await save("/api/store/products/bulk", "POST", { ids: picked, action, value }, "Done")) setPicked([]); };
  const current = editing && editing !== "new" ? editing : null;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const v = formValues(e.currentTarget);
    const body = { ...v, is_active: v.is_active === "on" };
    const ok = current ? await save(`/api/store/products/${current.id}`, "PATCH", body) : await save("/api/store/products", "POST", body, "Product added");
    if (ok) setEditing(null);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">{products.length}{limit < 100000 ? ` of ${limit}` : ""} products</p>
        <div className="flex gap-2"><button type="button" className={ghost} onClick={() => setMany(true)}>Add many</button><button type="button" className={primary} onClick={() => setEditing("new")}>Add product</button></div>
      </div>
      {editing && (
        <form key={current?.id ?? "new"} onSubmit={submit} className={`${card} grid gap-4 md:grid-cols-2`}>
          <Field label="Product name" name="name" required defaultValue={current?.name} />
          <Field label="Category" name="category" defaultValue={current?.category ?? ""} />
          <Field label="Price" name="price" required inputMode="decimal" defaultValue={fromMinor(current?.price)} />
          <Field label="Old price (shown crossed out)" name="compare_at_price" inputMode="decimal" defaultValue={fromMinor(current?.compare_at_price)} />
          <Field label="Stock" name="stock" type="number" min={0} defaultValue={current?.stock ?? ""} help="Leave empty if you do not count stock." />
          <Field label="Sizes or choices" name="options" defaultValue={current?.options?.join(", ") ?? ""} placeholder="S, M, L, XL" help="Separate with commas. Leave empty if there is nothing to choose." />
          <Photo key={current?.id ?? "new"} start={current?.image_url ?? ""} />
          <div className="md:col-span-2"><Field area label="Description" name="description" defaultValue={current?.description ?? ""} help="Your own words help this page get found in search." /></div>
          <label className="flex items-center gap-3 text-sm font-semibold"><input type="checkbox" name="is_active" defaultChecked={current?.is_active ?? true} /> Show in the store</label>
          <div className="flex flex-wrap justify-end gap-2">
            {current && <button type="button" disabled={busy} className={`${ghost} text-rose-600`} onClick={async () => { if (confirm(`Delete ${current.name}?`) && (await save(`/api/store/products/${current.id}`, "DELETE", undefined, "Deleted"))) setEditing(null); }}>Delete</button>}
            <button type="button" className={ghost} onClick={() => setEditing(null)}>Cancel</button>
            <button disabled={busy} className={primary}>{current ? "Save product" : "Add product"}</button>
          </div>
        </form>
      )}
      {many && <AddMany onDone={() => setMany(false)} />}
      {products.length > 0 && (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            <input type="search" aria-label="Find a product" placeholder="Find a product" value={q} onChange={(e) => setQ(e.target.value)} className="min-h-11 min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3" />
            {categories.length > 0 && <select aria-label="Category" value={cat} onChange={(e) => setCat(e.target.value)} className="min-h-11 rounded-xl border border-slate-300 bg-white px-3"><option value="">All categories</option>{categories.map((c) => <option key={c}>{c}</option>)}</select>}
            <button type="button" className={ghost} onClick={() => setPicked(shown.every((p) => picked.includes(p.id)) ? [] : shown.map((p) => p.id))}>Select all {shown.length}</button>
          </div>
          {picked.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 rounded-xl bg-slate-900 p-3 text-sm text-white"><span className="mr-2 font-bold">{picked.length} selected</span>
              <button type="button" disabled={busy} className={ghost} onClick={() => bulk("show")}>Show</button><button type="button" disabled={busy} className={ghost} onClick={() => bulk("hide")}>Hide</button>
              <button type="button" disabled={busy} className={ghost} onClick={() => { const v = prompt("New category for the selected products"); if (v !== null) bulk("category", v); }}>Set category</button>
              <button type="button" disabled={busy} className={ghost} onClick={() => { const v = prompt("Change prices by what percent? 10 raises, -15 lowers"); if (v) bulk("price", v); }}>Change price</button>
              <button type="button" disabled={busy} className={`${ghost} text-rose-600`} onClick={() => confirm(`Delete ${picked.length} products? This cannot be undone.`) && bulk("delete")}>Delete</button>
            </div>
          )}
        </div>
      )}
      <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {shown.map((p) => (
          <li key={p.id} className="flex items-center gap-4 p-4">
            <input type="checkbox" aria-label={`Select ${p.name}`} className="h-5 w-5 shrink-0" checked={picked.includes(p.id)} onChange={(e) => setPicked(e.target.checked ? [...picked, p.id] : picked.filter((x) => x !== p.id))} />
            {p.image_url ? <img src={p.image_url} alt="" className="h-12 w-12 rounded-lg object-cover" /> : <div className="h-12 w-12 rounded-lg bg-slate-100" />}
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-slate-900">{p.name}</p>
              <p className="text-sm text-slate-500">{formatMoney(p.price, currency)} · {p.stock === null ? "stock not counted" : `${p.stock} in stock`}{p.is_active ? "" : " · hidden"}</p>
            </div>
            <button type="button" className={ghost} onClick={() => setEditing(p)}>Edit</button>
          </li>
        ))}
        {!products.length && <li className="p-6 text-sm text-slate-500">No products yet.</li>}
      </ul>
    </div>
  );
}
