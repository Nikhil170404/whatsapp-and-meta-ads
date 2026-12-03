// @vitest-environment node
import { describe, it, expect, beforeAll, beforeEach } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { applyOffers, offerLine, type Offer } from "../lib/store/offers";
import { parseRows, nameFromFile } from "../lib/store/import";
import { offerSchema, storeUpdateSchema } from "../lib/store/validate";
import { LANGUAGES, WORD_KEYS, pickLanguage } from "../lib/store/i18n";
import { orderEmail, sampleOrder } from "../lib/store/email-template";

const base: Offer = { id: "o", store_id: "s", name: "Sale", banner: null, kind: "percent", value: 50, scope: "all", categories: [], product_ids: [], code: null, min_order: 0, starts_at: null, ends_at: null, is_active: true };

describe("sales and codes in the database", () => {
  let db: PGlite, store: string, shirt: string, cap: string;
  const customer = (code = "") => JSON.stringify({ name: "A", phone: "919876543210", address: "12 MG Road, Pune", code });
  const order = async (items: unknown, code = "") => (await db.query<any>("select * from place_store_order($1,$2,$3,'cod')", [store, JSON.stringify(items), customer(code)])).rows[0];
  const offer = (o: Partial<Offer>) => { const v = { ...base, ...o }; return db.query("insert into store_offers(store_id,name,kind,value,scope,categories,product_ids,code,min_order,starts_at,ends_at,is_active) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)", [store, v.name, v.kind, v.value, v.scope, v.categories, v.product_ids, v.code, v.min_order, v.starts_at, v.ends_at, v.is_active]); };
  beforeAll(async () => {
    db = new PGlite();
    await db.exec(readFileSync(join(process.cwd(), "supabase/schema.sql"), "utf8"));
    const u = (await db.query<any>("insert into users(facebook_user_id) values('o') returning id")).rows[0];
    store = (await db.query<any>("insert into stores(user_id,slug,name,shipping_fee,free_shipping_over) values($1,'offers','O',5000,100000) returning id", [u.id])).rows[0].id;
    const add = async (n: string, price: number, c: string) => (await db.query<any>("insert into store_products(store_id,slug,name,price,category) values($1,$2,$2,$3,$4) returning id", [store, n, price, c])).rows[0].id;
    shirt = await add("shirt", 99900, "Shirts"); cap = await add("cap", 20000, "Caps");
  });
  beforeEach(async () => { await db.query("delete from store_offers"); });

  it("takes the best running sale off, the same way the shop shows it", async () => {
    await offer({ value: 10 });
    await offer({ value: 33, scope: "categories", categories: ["Shirts"] });
    await offer({ value: 80, ends_at: "2020-01-01T00:00:00Z" });
    await offer({ value: 70, is_active: false });
    const o = await order([{ id: shirt, qty: 1 }, { id: cap, qty: 1 }]);
    const shown = applyOffers([{ id: shirt, price: 99900, category: "Shirts" }, { id: cap, price: 20000, category: "Caps" }] as any, [{ ...base, value: 10 }, { ...base, value: 33, scope: "categories", categories: ["Shirts"] }]);
    expect(Number(o.subtotal)).toBe(shown[0].price + shown[1].price);
    expect(Number(o.subtotal)).toBe(66933 + 18000);
  });
  it("applies a code only to what it covers, with its minimum", async () => {
    await offer({ code: "CAPS50", scope: "products", product_ids: [cap], min_order: 50000 });
    await expect(order([{ id: cap, qty: 1 }], "caps50")).rejects.toThrow(/CODE_MINIMUM/);
    await expect(order([{ id: shirt, qty: 1 }], "CAPS50")).rejects.toThrow(/CODE_NOT_FOR_THESE/);
    await expect(order([{ id: shirt, qty: 1 }], "NOPE")).rejects.toThrow(/BAD_CODE/);
    const o = await order([{ id: shirt, qty: 1 }, { id: cap, qty: 1 }], "caps50");
    expect([Number(o.discount), Number(o.shipping), Number(o.total), o.offer_code]).toEqual([10000, 0, 109900, "CAPS50"]);
  });
  it("never lets a discount make an order free", async () => {
    await offer({ kind: "amount", value: 10_000_000, code: "ALL" });
    const o = await order([{ id: cap, qty: 1 }], "ALL");
    expect(Number(o.total)).toBe(100 + 5000);
  });
});

describe("offers, menus, imports and names", () => {
  it("checks offer forms", () => {
    expect(offerSchema.parse({ name: "Diwali", kind: "amount", value: "100", scope: "all", code: "diwali 100" })).toMatchObject({ value: 10000, code: "DIWALI100" });
    for (const bad of [{ kind: "percent", value: 95 }, { kind: "percent", value: 0 }, { scope: "products" }]) expect(offerSchema.safeParse({ name: "x1", kind: "percent", value: 10, scope: "all", ...bad }).success).toBe(false);
  });
  it("shows the running offer line", () => {
    expect(offerLine([{ ...base, code: "X50", banner: "Festival" }], "INR")).toBe("Festival · Use code X50");
    expect(offerLine([{ ...base, is_active: false }], "INR")).toBeNull();
  });
  it("refuses script links in the menu", () => {
    expect(storeUpdateSchema.safeParse({ menu: [{ label: "x", link: "javascript:1" }] }).success).toBe(false);
    expect(storeUpdateSchema.safeParse({ menu: [{ label: "Shop", link: "#products" }] }).success).toBe(true);
  });
  it("reads pasted spreadsheet rows", () => {
    expect(parseRows('name,price\n"Shirt, blue",₹899,Shirts,5,S,M')).toEqual([{ name: "Shirt, blue", price: "899", category: "Shirts", stock: "5", options: "S, M" }]);
    expect(parseRows("Cap\t200")[0]).toMatchObject({ name: "Cap", price: "200" });
    expect(nameFromFile("blue_cotton-shirt.JPG")).toBe("blue cotton shirt");
  });
  it("has every shop word in every language, with a safe fallback", () => {
    expect(Object.keys(LANGUAGES).length).toBeGreaterThanOrEqual(20);
    for (const l of Object.values(LANGUAGES)) for (const k of WORD_KEYS) expect(l.words[k].trim()).not.toBe("");
    expect(pickLanguage("xx", "hi")).toBe("hi");
    expect(pickLanguage("__proto__", undefined)).toBe("en");
  });
  it("uses the current business name in emails", () => {
    const shop: any = { name: "New Name", currency: "INR", shipping_fee: 0, theme: "clean", email_style: "simple", email_message: "Thanks from {business}", logo_url: null };
    expect(orderEmail(shop, sampleOrder(shop), "Hi")).toContain("Thanks from New Name");
  });
});
