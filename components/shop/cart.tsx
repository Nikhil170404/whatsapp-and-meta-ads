"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Minus, Plus, ShoppingBag, X } from "lucide-react";
import { formatMoney, type Currency } from "@/lib/store/money";
import type { PaymentMethod } from "@/lib/store/types";
import { useWords } from "./words";

export interface CartProduct { id: string; name: string; price: number; image: string | null; stock: number | null; options?: string[]; option?: string }
type Line = CartProduct & { qty: number };
export interface ShopInfo { slug: string; name: string; currency: Currency; shippingFee: number; freeOver: number | null; methods: PaymentMethod[]; accent: string }

const Ctx = createContext<{ add: (p: CartProduct) => void } | null>(null);
const lineKey = (p: { id: string; option?: string }) => `${p.id}:${p.option ?? ""}`;
const maxQty = (p: CartProduct) => Math.min(99, p.stock ?? 99);

export function AddToCart({ product, className = "", compact = false }: { product: CartProduct; className?: string; compact?: boolean }) {
  const cart = useContext(Ctx);
  const w = useWords();
  const gone = product.stock === 0;
  const choices = product.options ?? [];
  const [option, setOption] = useState("");
  return (
    <div className="space-y-2">
      {choices.length > 0 && !gone && (
        <select aria-label={`Choose for ${product.name}`} value={option} onChange={(e) => setOption(e.target.value)} className={`w-full rounded-lg border border-[var(--shop-ink)]/20 bg-[var(--shop-bg)] px-2 ${compact ? "min-h-10 text-sm" : "min-h-11 px-3 text-base"}`}>
          <option value="">{w.choose}</option>
          {choices.map((c) => <option key={c}>{c}</option>)}
        </select>
      )}
      <button type="button" disabled={gone || (choices.length > 0 && !option)} onClick={() => cart?.add({ ...product, option })}
        className={compact
          ? `min-h-10 w-full rounded-lg border border-[var(--shop-accent)] bg-[var(--shop-bg)] px-2 text-sm font-bold text-[var(--shop-accent)] shadow-sm active:bg-[var(--shop-accent)] active:text-[var(--shop-on-accent)] disabled:opacity-50 ${className}`
          : `min-h-11 w-full rounded-lg bg-[var(--shop-accent)] px-4 text-base font-semibold text-[var(--shop-on-accent)] disabled:opacity-50 ${className}`}>
        {gone ? w.soldOut : compact ? w.add : w.addToCart}
      </button>
    </div>
  );
}

function loadRazorpay(): Promise<boolean> {
  if ((window as any).Razorpay) return Promise.resolve(true);
  return new Promise((done) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => done(true);
    s.onerror = () => done(false);
    document.body.appendChild(s);
  });
}

const field = "w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-base text-slate-900";

export function CartProvider({ shop, children }: { shop: ShopInfo; children: React.ReactNode }) {
  const w = useWords();
  const key = `cart:${shop.slug}`;
  const [lines, setLines] = useState<Line[]>([]);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [method, setMethod] = useState<PaymentMethod | undefined>(shop.methods[0]);

  useEffect(() => {
    try { const saved = JSON.parse(localStorage.getItem(key) ?? "[]"); if (Array.isArray(saved)) setLines(saved); } catch { /* a broken cart starts empty */ }
    setReady(true);
  }, [key]);
  useEffect(() => { if (ready) localStorage.setItem(key, JSON.stringify(lines)); }, [key, lines, ready]);

  const api = useMemo(() => ({
    add: (p: CartProduct) => {
      setError("");
      setLines((all) => all.some((l) => lineKey(l) === lineKey(p))
        ? all.map((l) => (lineKey(l) === lineKey(p) ? { ...p, qty: Math.min(maxQty(p), l.qty + 1) } : l))
        : [...all, { ...p, qty: 1 }]);
      setOpen(true);
    },
  }), []);

  const setQty = (key: string, qty: number) => setLines((all) => all.flatMap((l) => (lineKey(l) !== key ? [l] : qty < 1 ? [] : [{ ...l, qty: Math.min(maxQty(l), qty) }])));
  const count = lines.reduce((n, l) => n + l.qty, 0);
  const subtotal = lines.reduce((n, l) => n + l.price * l.qty, 0);
  const shipping = shop.shippingFee > 0 && (shop.freeOver == null || subtotal < shop.freeOver) ? shop.shippingFee : 0;
  const money = (n: number) => formatMoney(n, shop.currency);

  async function checkout(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy || !method) return;
    setBusy(true); setError("");
    const customer = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    delete customer.method;
    if (!customer.code) delete customer.code;
    try {
      if (method === "razorpay" && !(await loadRazorpay())) throw new Error("The payment window could not load. Check your connection.");
      const res = await fetch(`/api/shop/${shop.slug}/order`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items: lines.map((l) => ({ id: l.id, qty: l.qty, option: l.option || undefined })), customer, method }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "The order could not be placed.");
      localStorage.removeItem(key);
      if (data.redirect) return void (window.location.href = data.redirect);
      if (data.razorpay) {
        const rz = data.razorpay;
        const finish = () => { window.location.href = data.orderPath; };
        new (window as any).Razorpay({
          key: rz.key, order_id: rz.order_id, amount: rz.amount, currency: rz.currency, name: shop.name,
          prefill: { name: customer.name, contact: customer.phone, email: customer.email }, theme: { color: shop.accent },
          handler: async (r: any) => {
            await fetch(`/api/shop/${shop.slug}/verify`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: rz.token, razorpay_payment_id: r.razorpay_payment_id, razorpay_signature: r.razorpay_signature }) }).catch(() => {});
            finish();
          },
          modal: { ondismiss: finish },
        }).open();
        return;
      }
      window.location.href = data.orderPath;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(false);
    }
  }

  return (
    <Ctx.Provider value={api}>
      {children}
      {count > 0 && !open && (
        <button type="button" onClick={() => setOpen(true)} className="fixed bottom-4 left-4 right-4 z-40 flex min-h-14 items-center justify-center gap-3 rounded-xl bg-[var(--shop-accent)] px-6 text-base font-semibold text-[var(--shop-on-accent)] shadow-lg sm:left-auto">
          <ShoppingBag className="h-5 w-5" aria-hidden /> {w.viewCart} ({count}) · {money(subtotal)}
        </button>
      )}
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50" role="dialog" aria-modal="true" aria-label={w.cart} onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
          <div className="h-full w-full max-w-md overflow-y-auto bg-white p-5 text-slate-900">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">{w.cart}</h2>
              <button type="button" autoFocus onClick={() => setOpen(false)} aria-label="Close cart" className="flex h-11 w-11 items-center justify-center"><X className="h-5 w-5" /></button>
            </div>
            {lines.length === 0 ? <p className="py-10 text-slate-600">{w.empty}</p> : (
              <>
                <ul className="divide-y divide-slate-200">
                  {lines.map((l) => (
                    <li key={lineKey(l)} className="flex items-center gap-3 py-3">
                      <div className="min-w-0 flex-1"><p className="truncate font-medium">{l.name}{l.option ? ` (${l.option})` : ""}</p><p className="text-sm text-slate-600">{money(l.price)}</p></div>
                      <button type="button" onClick={() => setQty(lineKey(l), l.qty - 1)} aria-label={`One less ${l.name}`} className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300"><Minus className="h-4 w-4" /></button>
                      <span className="w-6 text-center tabular-nums">{l.qty}</span>
                      <button type="button" onClick={() => setQty(lineKey(l), l.qty + 1)} disabled={l.qty >= maxQty(l)} aria-label={`One more ${l.name}`} className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 disabled:opacity-40"><Plus className="h-4 w-4" /></button>
                    </li>
                  ))}
                </ul>
                <dl className="mt-3 space-y-1 border-t border-slate-200 pt-3 tabular-nums">
                  <div className="flex justify-between"><dt>{w.items}</dt><dd>{money(subtotal)}</dd></div>
                  <div className="flex justify-between"><dt>{w.delivery}</dt><dd>{shipping ? money(shipping) : w.free}</dd></div>
                  <div className="flex justify-between text-lg font-semibold"><dt>{w.total}</dt><dd>{money(subtotal + shipping)}</dd></div>
                </dl>
                {shop.methods.length === 0 ? <p className="mt-6 text-slate-600">This shop has not set up payments yet.</p> : (
                  <form onSubmit={checkout} className="mt-6 space-y-3">
                    <label className="block text-sm font-medium">{w.name}<input name="name" required minLength={2} autoComplete="name" className={field} /></label>
                    <label className="block text-sm font-medium">{w.mobile}<input name="phone" required type="tel" autoComplete="tel" className={field} /></label>
                    <label className="block text-sm font-medium">{w.email}<input name="email" type="email" autoComplete="email" className={field} /></label>
                    <label className="block text-sm font-medium">{w.address}<textarea name="address" required minLength={10} rows={3} autoComplete="street-address" className={field} /></label>
                    <label className="block text-sm font-medium">{w.note}<input name="note" maxLength={300} className={field} /></label>
                    <label className="block text-sm font-medium">{w.code}<input name="code" maxLength={20} autoCapitalize="characters" className={`${field} uppercase`} /><span className="mt-1 block text-xs font-normal text-slate-500">The discount is taken off when you place the order</span></label>
                    <fieldset className="space-y-2"><legend className="text-sm font-medium">{w.payment}</legend>
                      {shop.methods.map((m) => (<label key={m} className="flex min-h-11 items-center gap-3 rounded-lg border border-slate-300 px-3"><input type="radio" name="method" value={m} checked={method === m} onChange={() => setMethod(m)} />{w[m]}</label>))}
                    </fieldset>
                    {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
                    <button disabled={busy} className="min-h-12 w-full rounded-lg bg-[var(--shop-accent)] text-base font-semibold text-[var(--shop-on-accent)] disabled:opacity-60">{busy ? w.placing : w.placeOrder}</button>
                    <p className="text-xs text-slate-500">Your details go to {shop.name} to deliver this order.</p>
                  </form>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </Ctx.Provider>
  );
}
