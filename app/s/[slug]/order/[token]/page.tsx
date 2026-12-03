import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getPublicStore, shopBase, storeDb } from "@/lib/store/data";
import { formatMoney } from "@/lib/store/money";
import { cookies } from "next/headers";
import { LANGUAGES, pickLanguage } from "@/lib/store/i18n";
import type { Order } from "@/lib/store/types";

export const metadata: Metadata = { title: { absolute: "Your order" }, robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function OrderPage({ params }: { params: Promise<{ slug: string; token: string }> }) {
  const { slug, token } = await params;
  const store = /^[0-9a-f-]{36}$/i.test(token) ? await getPublicStore(slug) : null;
  if (!store) notFound();
  const { data } = await storeDb().from("store_orders").select("*").eq("public_token", token).eq("store_id", store.id).maybeSingle();
  if (!data) notFound();
  const o = data as Order;
  const w = LANGUAGES[pickLanguage((await cookies()).get("shop_lang")?.value, store.language)].words;
  const money = (n: number) => formatMoney(n, o.currency);
  const paid = o.payment_status === "paid";
  const help = store.whatsapp_number ? `https://wa.me/${store.whatsapp_number}?text=${encodeURIComponent(`Hi, about my order #${o.number}`)}` : null;
  return (
    <div className="max-w-xl">
      <h1 className="text-3xl font-semibold tracking-tight">{o.status === "cancelled" ? `Order #${o.number} was cancelled` : `${w.thanks} · #${o.number}`}</h1>
      <p className="mt-2 text-[var(--shop-soft)]">{w.status}: {o.status}. Payment: {paid ? "received" : o.payment_status === "refunded" ? "refunded" : o.payment_method === "cod" ? "pay on delivery" : "not received yet"}.</p>
      {!paid && o.status !== "cancelled" && o.payment_method === "link" && store.payment_link && (
        <a href={store.payment_link} rel="nofollow noopener" target="_blank" className="mt-5 inline-block rounded-lg bg-[var(--shop-accent)] px-6 py-3 font-semibold text-[var(--shop-on-accent)]">Pay {money(o.total)}</a>
      )}
      <ul className="mt-8 divide-y divide-current/10 rounded-2xl bg-[var(--shop-card)] p-5 tabular-nums">
        {o.items.map((i, n) => <li key={n} className="flex justify-between gap-4 py-2"><span>{i.name} × {i.qty}</span><span>{money(i.price * i.qty)}</span></li>)}
        {o.discount > 0 && <li className="flex justify-between py-2 font-medium"><span>Discount {o.offer_code}</span><span>−{money(o.discount)}</span></li>}
        <li className="flex justify-between py-2"><span>{w.delivery}</span><span>{o.shipping ? money(o.shipping) : w.free}</span></li>
        <li className="flex justify-between py-2 text-lg font-semibold"><span>{w.total}</span><span>{money(o.total)}</span></li>
      </ul>
      <p className="mt-5 text-sm text-[var(--shop-soft)]">Bookmark this page to check your order.</p>
      <div className="mt-5 flex gap-4 font-semibold">
        <Link href={shopBase(slug) || "/"} className="underline">{w.continue}</Link>
        {help && <a href={help} rel="nofollow noopener" target="_blank" className="underline">{w.askWhatsApp}</a>}
      </div>
    </div>
  );
}
