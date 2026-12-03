import type { SiteData } from "@/lib/site/blocks";
import type { Currency } from "./money";

export type PaymentMethod = "cod" | "link" | "razorpay" | "stripe";

export interface Store {
  id: string; user_id: string; slug: string; name: string;
  tagline: string | null; about: string | null; logo_url: string | null; banner_url: string | null;
  theme: string; accent_color: string | null; currency: Currency;
  whatsapp_number: string | null; contact_email: string | null; city: string | null;
  shipping_fee: number; free_shipping_over: number | null;
  seo_title: string | null; seo_description: string | null; google_verification: string | null;
  is_published: boolean; is_suspended: boolean; cod_enabled: boolean; payment_link: string | null;
  razorpay_key_id: string | null; razorpay_key_secret: string | null; stripe_secret_key: string | null;
  layout: string; category_nav: string; sections: string[]; email_style: string; email_message: string | null;
  language: string; menu: { label: string; link: string }[]; header_style: string; bg_color: string | null; ink_color: string | null; motion: string; font: string; corners: string; custom_css: string | null; home_blocks: SiteData | null; home_draft: SiteData | null;
  custom_domain: string | null; domain_verified: boolean; created_at: string; updated_at: string;
}

export interface StorePage { id: string; store_id: string; slug: string; title: string; body: string; show_in_menu: boolean; position: number; updated_at: string; blocks: SiteData | null; draft_blocks: SiteData | null }

export interface Product {
  id: string; store_id: string; slug: string; name: string; description: string | null; category: string | null;
  image_url: string | null; price: number; compare_at_price: number | null; stock: number | null;
  is_active: boolean; created_at: string; updated_at: string; options: string[];
}

export interface Order {
  id: string; store_id: string; number: number; public_token: string;
  customer_name: string; customer_phone: string; customer_email: string | null; address: string; note: string | null;
  items: { id: string; name: string; price: number; qty: number }[];
  subtotal: number; shipping: number; total: number; discount: number; offer_code: string | null; currency: Currency;
  payment_method: PaymentMethod; payment_status: "unpaid" | "paid" | "refunded";
  status: "new" | "confirmed" | "shipped" | "delivered" | "cancelled";
  provider_ref: string | null; payment_ref: string | null; paid_at: string | null; created_at: string;
}

/** A shop row safe to send to a browser: no payment secrets, only whether they are set. */
export function toOwnerStore(store: Store) {
  const { razorpay_key_secret, stripe_secret_key, ...rest } = store;
  return { ...rest, has_razorpay: !!(store.razorpay_key_id && razorpay_key_secret), has_stripe: !!stripe_secret_key };
}
export type OwnerStore = ReturnType<typeof toOwnerStore>;

export function paymentMethods(store: Store): PaymentMethod[] {
  const list: PaymentMethod[] = [];
  if (store.razorpay_key_id && store.razorpay_key_secret) list.push("razorpay");
  if (store.stripe_secret_key) list.push("stripe");
  if (store.payment_link) list.push("link");
  if (store.cod_enabled) list.push("cod");
  return list;
}

export const METHOD_LABEL: Record<PaymentMethod, string> = {
  razorpay: "Pay online (UPI, cards, net banking)",
  stripe: "Pay by card (Stripe)",
  link: "Pay by payment link",
  cod: "Cash on delivery",
};
