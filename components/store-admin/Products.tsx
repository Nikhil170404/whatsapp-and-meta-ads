"use client";

import { useState } from "react";
import { formatMoney, fromMinor, type Currency } from "@/lib/store/money";
import type { Product } from "@/lib/store/types";
import { ImageDrop } from "./ImageDrop";
import { Field, card, formValues, ghost, primary, useSave } from "./ui";

function Photo({ start }: { start: string }) {
  const [url, setUrl] = useState(start);
  return <ImageDrop label="Photo" name="image_url" value={url} onChange={setUrl} />;
}

export function Products({ products, currency, limit }: { products: Product[]; currency: Currency; limit: number }) {
  const [editing, setEditing] = useState<Product | "new" | null>(products.length ? null : "new");
  const { busy, save } = useSave();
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
        <button type="button" className={primary} onClick={() => setEditing("new")}>Add product</button>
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
      <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {products.map((p) => (
          <li key={p.id} className="flex items-center gap-4 p-4">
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
