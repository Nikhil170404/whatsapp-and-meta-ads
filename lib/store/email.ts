import { Resend } from "resend";
import { orderEmail } from "./email-template";
import type { Order, Store } from "./types";

export * from "./email-template";

/** Order emails to the shopper and the shop. Never throws: an order must not fail over email. */
export async function sendOrderEmails(store: Store, order: Order, event: "placed" | "paid" | "shipped" | "delivered" | "cancelled") {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) return;
  const buyer = { placed: "We have received your order.", paid: "Your payment has been received.", shipped: "Your order is on its way.", delivered: "Your order has been delivered.", cancelled: "Your order has been cancelled." }[event];
  const seller = { placed: "You have a new order.", paid: "An order has been paid.", shipped: "", delivered: "", cancelled: "" }[event];
  const resend = new Resend(key);
  const sender = `${store.name.replace(/[<>"\r\n]/g, "")} <${from}>`;
  const jobs: Promise<unknown>[] = [];
  if (order.customer_email) jobs.push(resend.emails.send({ from: sender, to: order.customer_email, replyTo: store.contact_email ?? undefined, subject: `Order #${order.number}: ${buyer}`, html: orderEmail(store, order, buyer) }));
  if (seller && store.contact_email) jobs.push(resend.emails.send({ from: sender, to: store.contact_email, subject: `Order #${order.number}: ${seller}`, html: orderEmail(store, order, seller) }));
  const results = await Promise.allSettled(jobs);
  for (const r of results) if (r.status === "rejected") console.error("[store email]", r.reason);
}
