"use client";

import { formatMoney } from "@/lib/store/money";
import type { Order } from "@/lib/store/types";
import { card, ghost, useSave } from "./ui";

const NEXT: Record<string, [string, string] | undefined> = { new: ["confirmed", "Confirm"], confirmed: ["shipped", "Mark shipped"], shipped: ["delivered", "Mark delivered"] };

export function Orders({ orders }: { orders: Order[] }) {
  const { busy, save } = useSave();
  if (!orders.length) return <p className={`${card} text-sm text-slate-500`}>No orders yet. Share your store link to get the first one.</p>;
  return (
    <ul className="space-y-3">
      {orders.map((o) => {
        const act = (action: string) => save(`/api/store/orders/${o.id}`, "PATCH", { action });
        const next = o.status !== "cancelled" ? NEXT[o.status] : undefined;
        const manual = o.payment_method === "cod" || o.payment_method === "link";
        return (
          <li key={o.id} className={card}>
            <div className="flex flex-wrap justify-between gap-2">
              <p className="font-bold text-slate-900">#{o.number} · {o.customer_name}</p>
              <p className="font-bold tabular-nums">{formatMoney(o.total, o.currency)}</p>
            </div>
            <p className="text-sm text-slate-500">{new Date(o.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })} · {o.status} · {o.payment_method.toUpperCase()} {o.payment_status}</p>
            <p className="mt-2 text-sm text-slate-700">{o.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}</p>
            <p className="text-sm text-slate-500">{o.address}{o.note ? ` · Note: ${o.note}` : ""}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {next && <button disabled={busy} className={ghost} onClick={() => act(next[0])}>{next[1]}</button>}
              {manual && o.payment_status === "unpaid" && o.status !== "cancelled" && <button disabled={busy} className={ghost} onClick={() => act("paid")}>Mark paid</button>}
              {o.payment_status === "paid" && <button disabled={busy} className={ghost} onClick={() => confirm("Only marks the order. Send the money back from your payment account. Continue?") && act("refunded")}>Mark refunded</button>}
              <a className={`${ghost} inline-flex items-center`} target="_blank" rel="noopener" href={`https://wa.me/${o.customer_phone.length === 10 ? `91${o.customer_phone}` : o.customer_phone}?text=${encodeURIComponent(`Hi ${o.customer_name}, about your order #${o.number}`)}`}>WhatsApp</a>
              {o.status !== "cancelled" && o.status !== "delivered" && <button disabled={busy} className={`${ghost} text-rose-600`} onClick={() => confirm(`Cancel order #${o.number}?`) && act("cancelled")}>Cancel</button>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
