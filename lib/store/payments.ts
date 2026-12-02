/**
 * Payments with the shop's OWN Razorpay or Stripe account. The money goes straight to the
 * shop; ReplyKaro never holds it. Keys are stored encrypted and used only on the server.
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import { decryptSecret } from "@/lib/crypto/secrets";
import type { Order, Store } from "./types";

type Fetch = typeof fetch;

async function readJson(res: Response, provider: string) {
  const body: any = await res.json().catch(() => null);
  if (!res.ok) throw new Error(`${provider}: ${body?.error?.description || body?.error?.message || `request failed (${res.status})`}`);
  return body;
}

const razorpayAuth = (s: Store) => ({ Authorization: `Basic ${Buffer.from(`${s.razorpay_key_id}:${decryptSecret(s.razorpay_key_secret)}`).toString("base64")}` });
const stripeAuth = (s: Store) => ({ Authorization: `Bearer ${decryptSecret(s.stripe_secret_key)}` });

export async function createRazorpayOrder(store: Store, order: Order, http: Fetch = fetch): Promise<string> {
  const res = await http("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: { ...razorpayAuth(store), "Content-Type": "application/json" },
    body: JSON.stringify({ amount: order.total, currency: order.currency, receipt: `order-${order.number}`, notes: { order_id: order.id } }),
  });
  return (await readJson(res, "Razorpay")).id;
}

export function verifyRazorpaySignature(orderRef: string, paymentId: string, signature: string, secret: string): boolean {
  const expected = Buffer.from(createHmac("sha256", secret).update(`${orderRef}|${paymentId}`).digest("hex"));
  const given = Buffer.from(String(signature));
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export async function createStripeSession(store: Store, order: Order, successUrl: string, cancelUrl: string, http: Fetch = fetch): Promise<{ id: string; url: string }> {
  const form = new URLSearchParams({
    mode: "payment",
    success_url: successUrl,
    cancel_url: cancelUrl,
    client_reference_id: order.id,
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": order.currency.toLowerCase(),
    "line_items[0][price_data][unit_amount]": String(order.total),
    "line_items[0][price_data][product_data][name]": `${store.name} order #${order.number}`,
  });
  if (order.customer_email) form.set("customer_email", order.customer_email);
  const res = await http("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: { ...stripeAuth(store), "Content-Type": "application/x-www-form-urlencoded" },
    body: form.toString(),
  });
  const body = await readJson(res, "Stripe");
  return { id: body.id, url: body.url };
}

/** Asks the provider whether an order was paid. Returns the payment reference, or null. */
export async function findPayment(store: Store, order: Order, http: Fetch = fetch): Promise<string | null> {
  if (!order.provider_ref) return null;
  if (order.payment_method === "razorpay" && store.razorpay_key_secret) {
    const res = await http(`https://api.razorpay.com/v1/orders/${encodeURIComponent(order.provider_ref)}/payments`, { headers: razorpayAuth(store) });
    const body = await readJson(res, "Razorpay");
    const hit = body.items?.find((p: any) => p.status === "captured" && p.amount === order.total && p.currency === order.currency);
    return hit?.id ?? null;
  }
  if (order.payment_method === "stripe" && store.stripe_secret_key) {
    const res = await http(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(order.provider_ref)}`, { headers: stripeAuth(store) });
    const s = await readJson(res, "Stripe");
    const ok = s.payment_status === "paid" && s.client_reference_id === order.id && s.amount_total === order.total && String(s.currency).toUpperCase() === order.currency;
    return ok ? String(s.payment_intent ?? s.id) : null;
  }
  return null;
}
