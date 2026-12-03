"use client";

import { useState } from "react";
import { fromMinor, type Currency } from "@/lib/store/money";
import { FESTIVALS, isLive, offerSize, type Offer } from "@/lib/store/offers";
import { ProductPicker, type Pick } from "./ProductPicker";
import { Field, card, formValues, ghost, input, primary, useSave } from "./ui";

/** The browser's date box speaks local time without a zone; the server stores an exact moment. */
const toLocal = (iso: string | null) => (iso ? new Date(Date.parse(iso) - new Date(iso).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "");
const toIso = (v: string) => (v ? new Date(v).toISOString() : "");

export function Offers({ offers, products, currency }: { offers: Offer[]; products: Pick[]; currency: Currency }) {
  const { busy, save } = useSave();
  const [editing, setEditing] = useState<Partial<Offer> | null>(null);
  const [kind, setKind] = useState<Offer["kind"]>("percent");
  const [scope, setScope] = useState<Offer["scope"]>("all");
  const [ids, setIds] = useState<string[]>([]);
  const [cats, setCats] = useState<string[]>([]);
  const categories = [...new Set(products.map((p) => p.category).filter((c): c is string => !!c))].sort();
  function open(o: Partial<Offer>) { setEditing(o); setKind(o.kind ?? "percent"); setScope(o.scope ?? "all"); setIds(o.product_ids ?? []); setCats(o.categories ?? []); }
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const v = formValues(e.currentTarget);
    const body = { name: v.name, banner: v.banner, kind, value: v.value, scope, categories: cats, product_ids: ids, code: v.code, min_order: v.min_order, starts_at: toIso(v.starts_at), ends_at: toIso(v.ends_at), is_active: v.is_active === "on" };
    if (await save(editing?.id ? `/api/store/offers/${editing.id}` : "/api/store/offers", editing?.id ? "PUT" : "POST", body, "Offer saved")) setEditing(null);
  }
  const value = editing?.value ? (editing.kind === "amount" ? fromMinor(Number(editing.value)) : String(editing.value)) : "";
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2"><button type="button" className={primary} onClick={() => open({})}>New offer</button>{FESTIVALS.slice(0, 5).map((f) => <button type="button" key={f} className={ghost} onClick={() => open({ name: f, banner: `${f} is on` })}>{f}</button>)}</div>
      {editing && (
        <form key={editing.id ?? editing.name ?? "new"} onSubmit={submit} className={`${card} grid gap-4 md:grid-cols-2`}>
          <Field label="Offer name" name="name" required defaultValue={editing.name} />
          <Field label="Line across the top of your store" name="banner" defaultValue={editing.banner ?? ""} placeholder="Diwali sale: up to 50% off" />
          <label className="text-sm font-semibold">Take off<select className={input} value={kind} onChange={(e) => setKind(e.target.value as Offer["kind"])}><option value="percent">A percentage</option><option value="amount">A fixed amount</option></select></label>
          <Field label={kind === "percent" ? "Percent off (1 to 90)" : `Amount off (${currency})`} name="value" required inputMode="decimal" defaultValue={value} />
          <label className="text-sm font-semibold">Applies to<select className={input} value={scope} onChange={(e) => setScope(e.target.value as Offer["scope"])}><option value="all">Every product</option><option value="categories">Some categories</option><option value="products">Products I choose</option></select></label>
          <Field label="Discount code (optional)" name="code" defaultValue={editing.code ?? ""} placeholder="DIWALI50" help="Empty means the sale applies by itself." />
          {scope === "categories" && <fieldset className="flex flex-wrap gap-3 md:col-span-2"><legend className="text-sm font-semibold">Categories</legend>{categories.length ? categories.map((c) => <label key={c} className="flex min-h-10 items-center gap-2 text-sm"><input type="checkbox" checked={cats.includes(c)} onChange={(e) => setCats(e.target.checked ? [...cats, c] : cats.filter((x) => x !== c))} />{c}</label>) : <p className="text-sm text-slate-500">Give your products a category first.</p>}</fieldset>}
          {scope === "products" && <div className="md:col-span-2"><ProductPicker products={products} chosen={ids} onChange={setIds} /></div>}
          <Field label="Starts (optional)" name="starts_at" type="datetime-local" defaultValue={toLocal(editing.starts_at ?? null)} />
          <Field label="Ends (optional)" name="ends_at" type="datetime-local" defaultValue={toLocal(editing.ends_at ?? null)} />
          <Field label="Smallest order for the code" name="min_order" inputMode="decimal" defaultValue={editing.min_order ? fromMinor(Number(editing.min_order)) : ""} />
          <label className="flex items-center gap-3 text-sm font-semibold"><input type="checkbox" name="is_active" defaultChecked={editing.is_active ?? true} /> Offer is on</label>
          <div className="flex justify-end gap-2 md:col-span-2">
            {editing.id && <button type="button" className={`${ghost} text-rose-600`} onClick={async () => { if (confirm("Delete this offer?") && (await save(`/api/store/offers/${editing.id}`, "DELETE", undefined, "Deleted"))) setEditing(null); }}>Delete</button>}
            <button type="button" className={ghost} onClick={() => setEditing(null)}>Cancel</button><button disabled={busy} className={primary}>Save offer</button>
          </div>
        </form>
      )}
      <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
        {offers.map((o) => <li key={o.id} className="flex flex-wrap items-center justify-between gap-3 p-4"><div><p className="font-semibold">{o.name} · {offerSize(o, currency)}{o.code ? ` · ${o.code}` : ""}</p><p className="text-sm text-slate-500">{isLive(o) ? "Running now" : o.is_active ? "Waiting or ended" : "Off"}{o.ends_at ? ` · ends ${new Date(o.ends_at).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}` : ""}</p></div><div className="flex gap-2"><button type="button" disabled={busy} className={ghost} onClick={() => save(`/api/store/offers/${o.id}`, "PUT", { is_active: !o.is_active })}>{o.is_active ? "Turn off" : "Turn on"}</button><button type="button" className={ghost} onClick={() => open(o)}>Edit</button></div></li>)}
        {!offers.length && <li className="p-6 text-sm text-slate-500">No offers yet. Pick a festival above or make your own.</li>}
      </ul>
    </div>
  );
}
