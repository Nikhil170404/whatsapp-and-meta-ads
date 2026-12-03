/** Sales as shoppers see them. The database applies the same rules again when the order is placed. */
import { formatMoney, type Currency } from "./money";
import type { Product } from "./types";

export interface Offer {
  id: string; store_id: string; name: string; banner: string | null; kind: "percent" | "amount"; value: number;
  scope: "all" | "categories" | "products"; categories: string[]; product_ids: string[]; code: string | null;
  min_order: number; starts_at: string | null; ends_at: string | null; is_active: boolean;
}

export const isLive = (o: Offer, now = Date.now()) => o.is_active && (!o.starts_at || Date.parse(o.starts_at) <= now) && (!o.ends_at || Date.parse(o.ends_at) > now);

export const covers = (o: Offer, p: Pick<Product, "id" | "category">) =>
  o.scope === "all" || (o.scope === "categories" && !!p.category && o.categories.includes(p.category)) || (o.scope === "products" && o.product_ids.includes(p.id));

const off = (o: Offer, price: number) => Math.min(o.kind === "percent" ? Math.floor((price * Number(o.value)) / 100) : Number(o.value), Math.max(price - 100, 0));

/** Lowers prices for running sales and keeps the old price to show crossed out. */
export function applyOffers(products: Product[], offers: Offer[], now = Date.now()): Product[] {
  const sales = offers.filter((o) => !o.code && isLive(o, now));
  if (!sales.length) return products;
  return products.map((p) => {
    const best = Math.max(0, ...sales.filter((o) => covers(o, p)).map((o) => off(o, p.price)));
    return best ? { ...p, price: p.price - best, compare_at_price: Math.max(p.price, p.compare_at_price ?? 0) } : p;
  });
}

export const offerSize = (o: Offer, currency: Currency) => (o.kind === "percent" ? `${o.value}% off` : `${formatMoney(Number(o.value), currency)} off`);

/** The line shown across the top of the shop, or null when nothing is running. */
export function offerLine(offers: Offer[], currency: Currency, now = Date.now()): string | null {
  const live = offers.filter((o) => isLive(o, now));
  const o = live.find((x) => x.banner) ?? live.find((x) => !x.code);
  if (!o) return null;
  const words = o.banner || `${o.name}: ${offerSize(o, currency)}`;
  return o.code ? `${words} · Use code ${o.code}` : words;
}

export const FESTIVALS = ["Diwali sale", "Holi offer", "Eid offer", "Christmas sale", "New Year sale", "Independence Day sale", "Weekend offer", "Clearance sale"];
