import { storeDb } from "./data";
import { sendOrderEmails } from "./email";
import { findPayment } from "./payments";
import type { Order, Store } from "./types";

/** Marks an order paid exactly once; the confirmation email goes out only on that change. */
export async function markPaid(store: Store, orderId: string, paymentRef: string): Promise<boolean> {
  const { data, error } = await storeDb().from("store_orders")
    .update({ payment_status: "paid", payment_ref: paymentRef, paid_at: new Date().toISOString() })
    .eq("id", orderId).eq("store_id", store.id).eq("payment_status", "unpaid").select("*").maybeSingle();
  if (error) throw new Error(error.message);
  if (data) await sendOrderEmails(store, data, "paid");
  return !!data;
}

/** Checks unpaid online orders with the provider, for shoppers who closed the tab after paying. */
export async function reconcilePayments(store: Store, orders: Order[], limit = 10) {
  const pending = orders.filter((o) => o.payment_status === "unpaid" && o.provider_ref).slice(0, limit);
  const results = await Promise.allSettled(pending.map(async (o) => {
    const ref = await findPayment(store, o);
    if (ref && (await markPaid(store, o.id, ref))) Object.assign(o, { payment_status: "paid", payment_ref: ref });
  }));
  for (const r of results) if (r.status === "rejected") console.error("[store reconcile]", r.reason?.message);
}
