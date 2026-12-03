import { z } from "zod";
import { toMinor } from "./money";
import { safeLink } from "@/lib/site/blocks";
import { safeCss } from "./css";
import { isLanguage } from "./i18n";
import { CORNERS, EMAIL_STYLES, FONTS, HEADERS, LAYOUTS, SECTIONS, isThemeId } from "./themes";

const RESERVED = ["admin", "api", "www", "store", "shop", "replykaro", "support", "help", "signin"];

export function slugify(text: string, max = 40): string {
  return text.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, max).replace(/-+$/, "");
}

/** A shop address derived from its name; names in other scripts fall back to "shop-xxxx". */
export function storeSlug(name: string, suffix = ""): string {
  let base = slugify(name, 34);
  if (base.length < 3 || RESERVED.includes(base)) base = `shop-${base || Math.random().toString(36).slice(2, 7)}`.slice(0, 34);
  return suffix ? `${base}-${suffix}` : base;
}

const text = (max: number) => z.string().trim().max(max);
const optional = (max: number) => text(max).transform((v) => v || null).nullable().optional();
const httpsUrl = text(600).refine((v) => !v || /^https:\/\/[^\s"'<>]+$/i.test(v), "Use a link that starts with https://")
  .transform((v) => v || null).nullable().optional();
const phone = text(20).transform((v) => v.replace(/[^\d]/g, "")).refine((v) => !v || (v.length >= 10 && v.length <= 15), "Enter the number with country code")
  .transform((v) => (v.length === 10 ? `91${v}` : v) || null).nullable().optional();
const email = text(160).refine((v) => !v || z.string().email().safeParse(v).success, "Enter a valid email")
  .transform((v) => v || null).nullable().optional();
const money = (label: string) => z.union([z.string(), z.number()]).transform((v, ctx) => {
  const m = toMinor(v);
  if (m === null) { ctx.addIssue({ code: "custom", message: `${label} must be a number like 499 or 499.50` }); return z.NEVER; }
  return m;
});
const optionalMoney = (label: string) => z.union([z.literal(""), z.null(), money(label)]).transform((v) => (v === "" ? null : v)).optional();

export const storeCreateSchema = z.object({
  name: text(60).min(2, "Enter your business name"),
  whatsapp_number: phone,
  currency: z.enum(["INR", "USD"]).default("INR"),
  city: optional(80),
  template: text(40).optional(),
});

export const storeUpdateSchema = z.object({
  name: text(60).min(2, "Enter your business name").optional(),
  tagline: optional(120),
  about: optional(2000),
  logo_url: httpsUrl,
  banner_url: httpsUrl,
  theme: z.string().refine(isThemeId, "Unknown theme").optional(),
  accent_color: text(7).refine((v) => !v || /^#[0-9a-fA-F]{6}$/.test(v), "Use a colour like #0f7a45").transform((v) => v || null).nullable().optional(),
  whatsapp_number: phone,
  contact_email: email,
  city: optional(80),
  shipping_fee: money("Delivery charge").optional(),
  free_shipping_over: optionalMoney("Free delivery amount"),
  seo_title: optional(70),
  seo_description: optional(170),
  google_verification: text(100).refine((v) => !v || /^[A-Za-z0-9_-]+$/.test(v), "Paste only the code, not the whole tag").transform((v) => v || null).nullable().optional(),
  is_published: z.boolean().optional(),
  layout: z.enum(LAYOUTS.map((l) => l[0]) as [string, ...string[]]).optional(),
  category_nav: z.enum(["top", "side"]).optional(),
  motion: z.enum(["none", "gentle", "lively"]).optional(),
  font: z.enum(FONTS.map((f) => f[0]) as [string, ...string[]]).optional(),
  corners: z.enum(CORNERS.map((c) => c[0]) as [string, ...string[]]).optional(),
  menu: z.array(z.object({ label: text(30).min(1, "Name every menu item"), link: text(600).refine((v) => !!safeLink(v), "Menu links start with /, #, https://, tel: or mailto:") })).max(8).optional(),
  language: z.string().refine(isLanguage, "Choose a language from the list").optional(),
  header_style: z.enum(HEADERS.map((h) => h[0]) as [string, ...string[]]).optional(),
  bg_color: text(7).refine((v) => !v || /^#[0-9a-fA-F]{6}$/.test(v), "Use a colour like #ffffff").transform((v) => v || null).nullable().optional(),
  ink_color: text(7).refine((v) => !v || /^#[0-9a-fA-F]{6}$/.test(v), "Use a colour like #111111").transform((v) => v || null).nullable().optional(),
  custom_css: text(10_000).refine((v) => !v || safeCss(v), "Custom styles cannot load outside files or contain HTML or scripts").transform((v) => v || null).nullable().optional(),
  sections: z.array(z.string().refine((s) => s in SECTIONS)).max(4).refine((a) => new Set(a).size === a.length && a.includes("products"), "Keep the products section, each section once").optional(),
  email_style: z.enum(EMAIL_STYLES.map((l) => l[0]) as [string, ...string[]]).optional(),
  email_message: optional(500),
});

export const paymentsSchema = z.object({
  cod_enabled: z.boolean().optional(),
  payment_link: httpsUrl,
  razorpay_key_id: text(60).refine((v) => !v || /^rzp_(test|live)_[A-Za-z0-9]+$/.test(v), "A Razorpay Key ID starts with rzp_live_ or rzp_test_").optional(),
  razorpay_key_secret: text(120).optional(),
  stripe_secret_key: text(250).refine((v) => !v || /^(sk|rk)_(test|live)_[A-Za-z0-9]+$/.test(v), "A Stripe secret key starts with sk_live_ or sk_test_").optional(),
  remove: z.enum(["razorpay", "stripe"]).optional(),
});

export const productSchema = z.object({
  name: text(120).min(2, "Enter the product name"),
  description: optional(3000),
  category: optional(60),
  image_url: httpsUrl,
  price: money("Price").refine((v) => v >= 100, "Price must be at least 1"),
  compare_at_price: optionalMoney("Old price"),
  stock: z.union([z.literal(""), z.null(), z.coerce.number().int().min(0).max(1_000_000)]).transform((v) => (v === "" ? null : v)).optional(),
  is_active: z.boolean().optional(),
  options: z.union([z.string().max(600), z.array(z.string())]).transform((v) => [...new Set((Array.isArray(v) ? v : v.split(",")).map((o) => o.trim().slice(0, 30)).filter(Boolean))].slice(0, 20)).optional(),
});

export const orderSchema = z.object({
  items: z.array(z.object({ id: z.string().uuid(), qty: z.number().int().min(1).max(99), option: z.string().max(30).optional() })).min(1, "Your cart is empty").max(50),
  customer: z.object({
    name: text(80).min(2, "Enter your name"),
    phone: text(20).transform((v) => v.replace(/[^\d]/g, "")).refine((v) => v.length >= 10 && v.length <= 15, "Enter a valid mobile number"),
    email,
    address: text(500).min(10, "Enter your full delivery address"),
    note: optional(300),
    code: text(20).optional(),
  }),
  method: z.enum(["cod", "link", "razorpay", "stripe"]),
});

export const firstProblem = (error: z.ZodError) => error.issues[0]?.message ?? "Check the form and try again";

export const pageSchema = z.object({
  title: text(80).min(2, "Enter a page title"),
  body: text(20000),
  show_in_menu: z.boolean().optional(),
  position: z.number().int().min(0).max(1000).optional(),
});

const when = z.union([z.literal(""), z.null(), z.string().datetime({ offset: true })]).transform((v) => v || null).optional();

export const offerSchema = z.object({
  name: text(60).min(2, "Name the offer"),
  banner: optional(120),
  kind: z.enum(["percent", "amount"]),
  value: z.union([z.string(), z.number()]),
  scope: z.enum(["all", "categories", "products"]),
  categories: z.array(text(60)).max(100).default([]),
  product_ids: z.array(z.string().uuid()).max(2000).default([]),
  code: text(20).transform((v) => v.toUpperCase().replace(/\s+/g, "") || null).refine((v) => !v || /^[A-Z0-9]{3,20}$/.test(v), "A code is 3 to 20 letters and numbers").nullable().optional(),
  min_order: optionalMoney("Smallest order"),
  starts_at: when,
  ends_at: when,
  is_active: z.boolean().default(true),
}).transform((o, ctx) => {
  const bad = (message: string) => { ctx.addIssue({ code: "custom", message }); return z.NEVER; };
  const value = o.kind === "percent" ? Number(o.value) : toMinor(o.value);
  if (o.kind === "percent" && !(Number.isInteger(value) && value! >= 1 && value! <= 90)) return bad("Percent off must be a whole number from 1 to 90");
  if (!value || value <= 0) return bad("Enter how much to take off");
  if (o.scope === "categories" && !o.categories.length) return bad("Choose at least one category");
  if (o.scope === "products" && !o.product_ids.length) return bad("Choose at least one product");
  if (o.starts_at && o.ends_at && new Date(o.ends_at) <= new Date(o.starts_at)) return bad("The offer must end after it starts");
  return { ...o, value, min_order: o.min_order ?? 0 };
});

export const bulkSchema = z.object({
  ids: z.array(z.string().uuid()).min(1, "Select some products").max(500),
  action: z.enum(["show", "hide", "delete", "category", "price"]),
  value: text(60).optional(),
});
