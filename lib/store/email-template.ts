import { fillText, siteValues } from "@/lib/site/fill";
import { formatMoney } from "./money";
import { themeFor } from "./themes";
import type { Order, Store } from "./types";

export const escapeHtml = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function orderEmail(store: Store, order: Order, intro: string) {
  const style = store.email_style ?? "simple";
  const accent = themeFor(store.theme, store.accent_color, store.bg_color, store.ink_color);
  const mono = style === "receipt";
  const rows = order.items.map((i) => `<tr><td style="padding:8px 0;border-bottom:1px solid #e5e7e6">${escapeHtml(i.name)} &times; ${i.qty}</td><td align="right" style="border-bottom:1px solid #e5e7e6">${formatMoney(i.price * i.qty, order.currency)}</td></tr>`).join("");
  const logo = store.logo_url ? `<img src="${escapeHtml(store.logo_url)}" alt="" width="48" height="48" style="border-radius:8px;display:block;margin-bottom:12px">` : "";
  const head = style === "bold"
    ? `<div style="background:${accent.accent};color:${accent.onAccent};padding:28px 24px">${logo}<h1 style="margin:0;font-size:22px">${escapeHtml(store.name)}</h1><p style="margin:6px 0 0">Order #${order.number}</p></div>`
    : `<div style="padding:24px 24px 0;${mono ? "text-align:center" : ""}">${mono ? "" : logo}<h1 style="margin:0;font-size:20px">${escapeHtml(store.name)}</h1><p style="margin:6px 0 0;color:#55605a">Order #${order.number}</p></div>`;
  const note = store.email_message ? `<p style="white-space:pre-line">${escapeHtml(fillText(store.email_message, siteValues(store)))}</p>` : "";
  return `<div style="background:#f3f4f3;padding:24px 12px"><div style="font-family:${mono ? "ui-monospace,Menlo,monospace" : "system-ui,-apple-system,Segoe UI,sans-serif"};max-width:520px;margin:0 auto;background:#ffffff;color:#111714;border-radius:${mono ? 0 : 12}px;overflow:hidden;${mono ? "border:1px dashed #9aa39e" : ""}">
${head}<div style="padding:20px 24px 24px"><p style="margin-top:0">${escapeHtml(intro)}</p>
<table width="100%" style="border-collapse:collapse;font-size:15px">${rows}
${order.discount > 0 ? `<tr><td style="padding:8px 0">Discount ${escapeHtml(order.offer_code)}</td><td align="right">-${formatMoney(order.discount, order.currency)}</td></tr>` : ""}
<tr><td style="padding:8px 0">Delivery</td><td align="right">${formatMoney(order.shipping, order.currency)}</td></tr>
<tr><td style="padding:8px 0"><b>Total</b></td><td align="right"><b>${formatMoney(order.total, order.currency)}</b></td></tr></table>
<p><b>${escapeHtml(order.customer_name)}</b>, +${escapeHtml(order.customer_phone)}<br>${escapeHtml(order.address)}</p>${note}</div></div></div>`;
}

export const sampleOrder = (store: Store): Order => ({
  number: 1001, currency: store.currency, shipping: store.shipping_fee, subtotal: 129800, total: 129800 + store.shipping_fee,
  customer_name: "Asha Patil", customer_phone: "919876543210", address: "12 MG Road, Pune 411001",
  items: [{ id: "a", name: "Sample product", price: 49900, qty: 1 }, { id: "b", name: "Another product", price: 79900, qty: 1 }],
} as Order);
