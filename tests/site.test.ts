// @vitest-environment node
import { describe, it, expect, beforeAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { BLOCKS, blockGuide, makeSite, parseSite, readyVersion, safeImage, safeLink, sampleText, youtubeId } from "../lib/site/blocks";
import { SITE_TEMPLATES } from "../lib/site/templates";
import { fillSite, siteValues } from "../lib/site/fill";
import { localAllow } from "../lib/store/public-route";
import { safeCss } from "../lib/store/css";
import { existsSync } from "node:fs";
import { THEMES, contrast, isThemeId, themeFor } from "../lib/store/themes";

describe("page blocks", () => {
  it("accepts every block with its defaults", () => {
    const r = parseSite({ content: Object.entries(BLOCKS).map(([type, b]) => ({ type, props: b.defaults })) });
    expect(r.ok).toBe(true);
    expect(blockGuide()).toHaveLength(Object.keys(BLOCKS).length);
  });
  it("refuses script links, unknown blocks and drops unknown settings", () => {
    for (const bad of ["javascript:alert(1)", "//evil.example", "/\\evil.example", "data:text/html,x", "http://x.test"]) expect(safeLink(bad)).toBe("");
    expect(parseSite({ content: [{ type: "Hero", props: { buttonLink: "javascript:alert(1)" } }] }).ok).toBe(false);
    expect(parseSite({ content: [{ type: "Buttons", props: { items: [{ label: "x", link: "javascript:1" }] } }] }).ok).toBe(false);
    for (const type of ["Html", "__proto__", "constructor"]) expect(parseSite({ content: [{ type, props: {} }] }).ok).toBe(false);
    const r = parseSite({ content: [{ type: "Text", props: { text: "hi", onclick: "x", id: "a" } }, { type: "Text", props: { id: "a" } }] });
    if (!r.ok) throw new Error(r.error);
    expect(r.data.content[0].props).not.toHaveProperty("onclick");
    expect(r.data.content[0].props.id).not.toBe(r.data.content[1].props.id);
  });
  it("notices sample words before publishing", () => {
    expect(sampleText(makeSite([["Contact"]]))).toEqual(["Your address", "Your opening hours"]);
    expect(sampleText(makeSite([["Contact", { address: "12 MG Road", hours: "10 to 7" }]]))).toEqual([]);
  });
  it("reads only YouTube video links", () => {
    expect(youtubeId("https://youtu.be/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(youtubeId("https://evil.test/watch?v=dQw4w9WgXcQ")).toBeNull();
  });
  it("has at least twenty valid templates with unique names", () => {
    expect(SITE_TEMPLATES.length).toBeGreaterThanOrEqual(20);
    expect(new Set(SITE_TEMPLATES.map((t) => t.id)).size).toBe(SITE_TEMPLATES.length);
    for (const t of SITE_TEMPLATES) {
      expect(parseSite(t.data).ok).toBe(true);
      expect(isThemeId(t.theme)).toBe(true);
      expect(t.data.content.some((b) => b.type === "Hero")).toBe(true);
    }
  });
});

describe("a website from day one", () => {
  it("publishes no sample words and has its picture on disk", () => {
    for (const t of SITE_TEMPLATES) {
      const ready = readyVersion(t.data);
      expect(sampleText(ready)).toEqual([]);
      expect(ready.content.some((b) => b.type === "Hero")).toBe(true);
      const picture = ready.content.find((b) => b.type === "Hero")!.props.image;
      expect(safeImage(picture)).toBe(picture);
      expect(existsSync(`public${picture}`)).toBe(true);
    }
    for (const bad of ["/art/../x.svg", "/art/a.png", "//evil/art/a.svg"]) expect(safeImage(bad)).toBe("");
  });
  it("fills the business details from settings, wherever they appear", () => {
    const data = makeSite([["Contact", { title: "Contact {business}", address: "{city}", phone: "{phone}", hours: "", email: "{email}" }]]);
    const out = fillSite(data, siteValues({ name: "Asha {city}", city: "Pune", whatsapp_number: "919876543210", contact_email: null })).content[0].props;
    expect([out.title, out.address, out.phone, out.email]).toEqual(["Contact Asha {city}", "Pune", "+919876543210", ""]);
  });
});

describe("owner styles", () => {
  it("allows styling and refuses outside files or scripts", () => {
    expect(safeCss("[data-storefront] h1 { color: red; border-radius: 4px }")).toBe(true);
    for (const bad of ["a{background:url(https://x.test/p)}", "@import 'x'", "</style><script>", "a{b:expression(1)}", "a{background:\\75rl(x)}", "a{background:u/**/rl(x)}", "@font-face{src:x}"]) expect(safeCss(bad)).toBe(false);
  });
});

describe("limits without Redis", () => {
  it("stops after the maximum and opens again later", () => {
    const hit = (now: number) => localAllow("k", 3, 1000, now);
    expect([hit(0), hit(1), hit(2), hit(3), hit(2000)]).toEqual([true, true, true, false, true]);
  });
});

describe("database permissions", () => {
  it("keeps the public roles away from tables and store functions", async () => {
    const db = new PGlite();
    await db.exec("create role anon; create role authenticated; create role service_role bypassrls;");
    const schema = readFileSync(join(process.cwd(), "supabase/schema.sql"), "utf8");
    await db.exec(schema);
    await db.exec(schema);
    const open = await db.query<any>("select count(*)::int n from pg_tables where schemaname='public' and not rowsecurity");
    expect(open.rows[0].n).toBe(0);
    for (const role of ["anon", "authenticated"]) {
      const r = await db.query<any>("select bool_or(has_function_privilege($1, oid, 'execute')) can from pg_proc where proname in ('place_store_order','cancel_store_order','store_stats','save_login_code','use_login_code')", [role]);
      expect(r.rows[0].can).toBe(false);
    }
    const s = await db.query<any>("select bool_and(has_function_privilege('service_role', oid, 'execute')) can from pg_proc where proname in ('place_store_order','use_login_code')");
    expect(s.rows[0].can).toBe(true);
  });
});

describe("templates and colours", () => {
  it("gives every template its own layout", () => {
    const layouts = SITE_TEMPLATES.map((t) => [t.header, t.hero, t.cards, t.filter].join("|"));
    expect(new Set(layouts).size).toBe(SITE_TEMPLATES.length);
    const openings = new Set(SITE_TEMPLATES.map((t) => t.hero)), styles = new Set(SITE_TEMPLATES.map((t) => t.cards));
    expect(openings.size).toBeGreaterThanOrEqual(11);
    expect(styles.size).toBeGreaterThanOrEqual(11);
  });
  it("offers each template several real colour sets", () => {
    for (const t of SITE_TEMPLATES) {
      expect(new Set(t.colours).size).toBeGreaterThanOrEqual(4);
      expect(t.colours.every(isThemeId)).toBe(true);
    }
  });
  it("keeps every colour set readable", () => {
    for (const t of THEMES) {
      expect([t.id, contrast(t.bg, t.ink) >= 7]).toEqual([t.id, true]);
      for (const [a, b] of [[t.bg, t.soft], [t.card, t.soft], [t.accent, t.onAccent], [t.bg, t.accent]]) expect([t.id, a, b, contrast(a, b) >= 4.5]).toEqual([t.id, a, b, true]);
    }
  });
  it("stays readable when an owner picks only a background", () => {
    for (const bg of ["#000000", "#ffffff", "#123456", "#f0e0d0", "#888888"]) {
      const t = themeFor("clean", null, bg);
      expect(contrast(t.bg, t.ink)).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe("orders with choices", () => {
  let db: PGlite, store: string, shirt: string;
  const order = (items: unknown) => db.query<any>("select * from place_store_order($1,$2,$3,'cod')", [store, JSON.stringify(items), JSON.stringify({ name: "A", phone: "919876543210", address: "12 MG Road, Pune" })]);
  beforeAll(async () => {
    db = new PGlite();
    await db.exec(readFileSync(join(process.cwd(), "supabase/schema.sql"), "utf8"));
    const u = (await db.query<any>("insert into users(facebook_user_id) values('c') returning id")).rows[0];
    store = (await db.query<any>("insert into stores(user_id,slug,name) values($1,'choices','C') returning id", [u.id])).rows[0].id;
    shirt = (await db.query<any>("insert into store_products(store_id,slug,name,price,stock,options) values($1,'s','Shirt',100,3,'{S,M}') returning id", [store])).rows[0].id;
  });
  it("needs a listed choice and shows it on the order", async () => {
    await expect(order([{ id: shirt, qty: 1 }])).rejects.toThrow(/CHOICE_NEEDED/);
    await expect(order([{ id: shirt, qty: 1, option: "XXL" }])).rejects.toThrow(/CHOICE_NEEDED/);
    await expect(order([{ id: shirt, qty: 2, option: "S" }, { id: shirt, qty: 2, option: "M" }])).rejects.toThrow(/OUT_OF_STOCK/);
    const o = (await order([{ id: shirt, qty: 2, option: "S" }, { id: shirt, qty: 1, option: "M" }])).rows[0];
    expect(o.items.map((i: any) => i.name).sort()).toEqual(["Shirt (M)", "Shirt (S)"]);
    expect(Number(o.total)).toBe(300);
  });
});
