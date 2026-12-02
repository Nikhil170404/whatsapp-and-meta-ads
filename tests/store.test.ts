// @vitest-environment node
import { describe, it, expect, beforeAll } from "vitest";
import { createHmac } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { formatMoney, toMinor } from "../lib/store/money";
import { customDomainPath, isPlatformHost, normaliseDomain } from "../lib/store/hosts";
import { findPayment, verifyRazorpaySignature } from "../lib/store/payments";
import { orderSchema, productSchema, storeCreateSchema, storeSlug, storeUpdateSchema } from "../lib/store/validate";
import { productJsonLd, safeJson } from "../lib/store/seo";
import { escapeHtml, orderEmail, sampleOrder } from "../lib/store/email-template";
import { imageType } from "../lib/store/upload";
import { toOwnerStore } from "../lib/store/types";

describe("place_store_order and friends", () => {
  let db: PGlite, store: string, other: string, saree: string, free: string, foreign: string;
  const customer = JSON.stringify({ name: "Asha", phone: "919876543210", email: "", address: "12 MG Road, Pune" });
  const place = (items: unknown, s = store) => db.query<any>("select * from place_store_order($1,$2,$3,'cod')", [s, JSON.stringify(items), customer]);
  const stock = async () => (await db.query<any>("select stock from store_products where id=$1", [saree])).rows[0].stock;
  const one = async (sql: string, p: unknown[] = []) => (await db.query<any>(sql, p)).rows[0];

  beforeAll(async () => {
    db = new PGlite();
    await db.exec(readFileSync(join(process.cwd(), "supabase/schema.sql"), "utf8"));
    const shop = async (n: string) => {
      const u = await one("insert into users(facebook_user_id) values($1) returning id", [n]);
      return (await one("insert into stores(user_id,slug,name,shipping_fee,free_shipping_over) values($1,$2,$2,5000,100000) returning id", [u.id, n])).id;
    };
    store = await shop("shop-one"); other = await shop("shop-two");
    const product = async (s: string, slug: string, price: number, qty: number | null) =>
      (await one("insert into store_products(store_id,slug,name,price,stock) values($1,$2,$2,$3,$4) returning id", [s, slug, price, qty])).id;
    saree = await product(store, "saree", 40000, 5); free = await product(store, "gift", 100, null); foreign = await product(other, "x", 100, null);
  });

  it("prices from the database, adds delivery, numbers orders and takes stock", async () => {
    const a = (await place([{ id: saree, qty: 1, price: 1 }, { id: saree, qty: 1 }])).rows[0];
    expect([Number(a.subtotal), Number(a.shipping), Number(a.total), a.number]).toEqual([80000, 5000, 85000, 1001]);
    expect(await stock()).toBe(3);
  });
  it("gives free delivery above the threshold", async () => {
    const o = (await place([{ id: saree, qty: 3 }])).rows[0];
    expect([Number(o.shipping), o.number]).toEqual([0, 1002]);
  });
  it("refuses more than the stock and changes nothing", async () => {
    await expect(place([{ id: free, qty: 1 }, { id: saree, qty: 1 }])).rejects.toThrow(/OUT_OF_STOCK:saree/);
    expect(await stock()).toBe(0);
  });
  it("refuses another shop's product, bad quantities and closed shops", async () => {
    await expect(place([{ id: foreign, qty: 1 }])).rejects.toThrow(/PRODUCT_UNAVAILABLE/);
    await expect(place([{ id: free, qty: -3 }])).rejects.toThrow(/BAD_QUANTITY/);
    await expect(place([])).rejects.toThrow(/EMPTY_CART/);
    await db.query("update stores set is_suspended=true where id=$1", [other]);
    await expect(place([{ id: foreign, qty: 1 }], other)).rejects.toThrow(/STORE_CLOSED/);
  });
  it("restocks a cancelled order once, only for its own shop", async () => {
    const o = await one("select id from store_orders where store_id=$1 and number=1002", [store]);
    const cancel = async (s: string) => (await one("select cancel_store_order($1,$2) ok", [o.id, s])).ok;
    expect(await cancel(other)).toBe(false);
    expect(await cancel(store)).toBe(true);
    expect(await cancel(store)).toBe(false);
    expect(await stock()).toBe(3);
  });
  it("lets a sign-in code work once, with five guesses", async () => {
    const ask = async (h: string) => (await one("select save_login_code('a@b.co',$1) ok", [h])).ok;
    const use = async (h: string) => (await one("select use_login_code('a@b.co',$1) ok", [h])).ok;
    expect(await ask("right")).toBe(true);
    expect(await ask("again")).toBe(false);
    expect(await use("right")).toBe(true);
    expect(await use("right")).toBe(false);
    await db.query("delete from login_codes");
    await ask("right");
    for (let i = 0; i < 5; i++) expect(await use("wrong")).toBe(false);
    expect(await use("right")).toBe(false);
    const later = async () => { await db.query("update login_codes set sent_at = now() - interval '2 minutes'"); return ask("next"); };
    for (let i = 0; i < 9; i++) expect(await later()).toBe(true);
    expect(await later()).toBe(false);
  });
  it("counts only paid, uncancelled orders as revenue", async () => {
    await db.query("update store_orders set payment_status='paid', paid_at=now() where store_id=$1", [store]);
    const s = (await one("select store_stats($1,30) s", [store])).s;
    expect([s.revenue_total, s.revenue_period, s.paid_orders, s.orders_total]).toEqual([85000, 85000, 1, 1]);
    expect(s.daily).toHaveLength(30);
  });
});

describe("store rules", () => {
  it("reads and writes money without rounding errors", () => {
    expect(toMinor("1,299.50")).toBe(129950);
    for (const bad of ["", "-1", "1.234", "abc", "1e5"]) expect(toMinor(bad)).toBeNull();
    expect(formatMoney(129950, "INR")).toBe("₹1,299.50");
  });
  it("validates forms", () => {
    expect(storeCreateSchema.parse({ name: "Asha Sarees", whatsapp_number: "98765 43210" }).whatsapp_number).toBe("919876543210");
    expect(productSchema.parse({ name: "Saree", price: "499", stock: "" })).toMatchObject({ price: 49900, stock: null });
    expect(productSchema.safeParse({ name: "Saree", price: "499", image_url: "javascript:alert(1)" }).success).toBe(false);
    expect(storeUpdateSchema.safeParse({ logo_url: "http://x.test/a.png" }).success).toBe(false);
    expect(storeUpdateSchema.parse({ name: "Ok" })).toEqual({ name: "Ok" });
    expect(productSchema.partial().parse({ is_active: false })).toEqual({ is_active: false });
    expect(orderSchema.safeParse({ items: [], customer: {}, method: "cod" }).success).toBe(false);
  });
  it("accepts pictures by their content only", () => {
    expect(imageType(Uint8Array.from([0xff, 0xd8, 0xff, 0xe0]))?.ext).toBe("jpg");
    expect(imageType(new TextEncoder().encode("<svg onload=alert(1)>"))).toBeNull();
  });
  it("escapes shop text in every email design", () => {
    for (const email_style of ["simple", "bold", "receipt"]) {
      const shop: any = { name: "<script>", currency: "INR", shipping_fee: 0, theme: "clean", email_style, email_message: "<b>x", logo_url: null };
      expect(orderEmail(shop, sampleOrder(shop), "Hi")).not.toMatch(/<script>|<b>x/);
    }
  });
  it("makes safe shop addresses", () => {
    expect(storeSlug("Asha's Sarees & Co.")).toBe("asha-s-sarees-co");
    expect(storeSlug("Admin")).toBe("shop-admin");
    expect(storeSlug("आशा")).toMatch(/^shop-[a-z0-9]+$/);
  });
  it("routes shop domains and refuses ours", () => {
    expect(isPlatformHost("www.replykaro.in")).toBe(true);
    expect(isPlatformHost("myshop.com", "https://www.replykaro.in")).toBe(false);
    expect(customDomainPath("MyShop.com:443", "/")).toBe("/s/~myshop.com");
    expect(customDomainPath("myshop.com", "/p/saree")).toBe("/s/~myshop.com/p/saree");
    expect(customDomainPath("myshop.com", "/api/shop/x/order")).toBeNull();
    expect(normaliseDomain("https://MyShop.com/path")).toBe("myshop.com");
    for (const bad of ["replykaro.in", "a.replykaro.com", "localhost", "x.vercel.app", "not a domain"]) expect(normaliseDomain(bad)).toBeNull();
  });
  it("checks payments with the provider, not the browser", async () => {
    const sig = createHmac("sha256", "s3cret").update("order_1|pay_1").digest("hex");
    expect(verifyRazorpaySignature("order_1", "pay_1", sig, "s3cret")).toBe(true);
    expect(verifyRazorpaySignature("order_2", "pay_1", sig, "s3cret")).toBe(false);
    const shop: any = { stripe_secret_key: "sk_test_x" };
    const order: any = { id: "o1", provider_ref: "cs_1", payment_method: "stripe", total: 500, currency: "INR" };
    const answer = (extra: object) => (async () => new Response(JSON.stringify({ payment_status: "paid", client_reference_id: "o1", amount_total: 500, currency: "inr", payment_intent: "pi_1", ...extra }))) as any;
    expect(await findPayment(shop, order, answer({}))).toBe("pi_1");
    for (const wrong of [{ amount_total: 1 }, { client_reference_id: "o2" }, { payment_status: "unpaid" }]) expect(await findPayment(shop, order, answer(wrong))).toBeNull();
  });
  it("never lets shop text or secrets escape", () => {
    const shop: any = { name: "S", slug: "s", currency: "INR", razorpay_key_secret: "SECRET-A", stripe_secret_key: "SECRET-B" };
    expect(safeJson(productJsonLd(shop, { name: "</script><b>", price: 100, slug: "p" } as any))).not.toContain("<");
    expect(escapeHtml('<img src=x onerror="1">')).not.toContain("<");
    expect(JSON.stringify(toOwnerStore(shop))).not.toContain("SECRET");
  });
});
