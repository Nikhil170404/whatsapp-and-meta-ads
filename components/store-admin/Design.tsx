"use client";

import Link from "next/link";
import { useState } from "react";
import { LANGUAGES } from "@/lib/store/i18n";
import { fromMinor } from "@/lib/store/money";
import { CORNERS, FONTS, HEADERS, LAYOUTS, SECTIONS, THEMES, contrast, themeFor } from "@/lib/store/themes";
import type { OwnerStore } from "@/lib/store/types";
import { ImageDrop } from "./ImageDrop";
import { LogoMaker } from "./LogoMaker";
import { SortList } from "./SortList";
import { Field, card, formValues, ghost, input, primary, useSave } from "./ui";

export function Design({ store }: { store: OwnerStore }) {
  const { busy, save } = useSave();
  const [theme, setTheme] = useState(store.theme);
  const [accent, setAccent] = useState(store.accent_color ?? "");
  const [bg, setBg] = useState(store.bg_color ?? "");
  const [ink, setInk] = useState(store.ink_color ?? "");
  const [header, setHeader] = useState(store.header_style);
  const [menu, setMenu] = useState((store.menu ?? []).map((m, i) => ({ ...m, key: `m${i}` })));
  const setItem = (key: string, k: "label" | "link", v: string) => setMenu(menu.map((m) => (m.key === key ? { ...m, [k]: v } : m)));
  const [layout, setLayout] = useState(store.layout);
  const [nav, setNav] = useState(store.category_nav);
  const [motion, setMotion] = useState(store.motion);
  const [font, setFont] = useState(store.font);
  const [corners, setCorners] = useState(store.corners);
  const [sections, setSections] = useState(store.sections);
  const [logo, setLogo] = useState(store.logo_url ?? "");
  const [banner, setBanner] = useState(store.banner_url ?? "");
  const hidden = Object.keys(SECTIONS).filter((s) => !sections.includes(s));
  const picked = themeFor(theme, accent, bg, ink);
  const colour = picked.accent;

  return (
    <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); const v = formValues(e.currentTarget); save("/api/store", "PATCH", { ...v, theme, layout, category_nav: nav, motion, font, corners, sections, accent_color: accent, bg_color: bg, ink_color: ink, header_style: header, menu: menu.map(({ label, link }) => ({ label, link })), is_published: v.is_published === "on" }); }}>
      {store.home_blocks && <p className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">Your home page is made in the page builder, so the home page order and product layout below do not change it. Colours still apply.</p>}
      <section className={`${card} flex flex-wrap items-center justify-between gap-3`}>
        <p className="text-sm font-semibold">Want a completely different layout? Choose another template.</p>
        <Link href="/wa/store/templates" className={`${ghost} inline-flex items-center`}>See templates</Link>
      </section>
      <section className={`${card} grid gap-4 md:grid-cols-2`}>
        <h2 className="text-lg font-bold md:col-span-2">Colour and layout</h2>
        <div role="radiogroup" aria-label="Colour set" className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6 md:col-span-2">
          {THEMES.map((t) => <button type="button" role="radio" aria-checked={theme === t.id} key={t.id} onClick={() => { setTheme(t.id); setAccent(""); setBg(""); setInk(""); }} style={{ background: t.bg, color: t.ink }} className={`min-h-16 rounded-xl border-2 p-2 text-left text-xs font-bold ${theme === t.id && !bg && !ink ? "border-slate-900" : "border-slate-200"}`}><span aria-hidden className="mb-1 block h-3 w-full rounded-full" style={{ background: t.accent }} />{t.name}</button>)}
        </div>
        <fieldset className="md:col-span-2"><legend className="text-sm font-semibold">Or your own colours</legend>
          <div className="mt-2 flex flex-wrap items-end gap-4">
            {([["Background", picked.bg, setBg], ["Words", picked.ink, setInk], ["Buttons", picked.accent, setAccent]] as const).map(([label, value, set]) => <label key={label} className="text-xs font-semibold">{label}<input type="color" className="mt-1 block h-11 w-16" value={value} onChange={(e) => set(e.target.value)} /></label>)}
            {(accent || bg || ink) && <button type="button" className={ghost} onClick={() => { setAccent(""); setBg(""); setInk(""); }}>Back to the colour set</button>}
          </div>
          <p className="mt-3 inline-block rounded-lg px-4 py-3 text-sm" style={{ background: picked.bg, color: picked.ink }}>How your words look <span className="ml-2 rounded-lg px-3 py-1 font-bold" style={{ background: picked.accent, color: picked.onAccent }}>Button</span></p>
          {contrast(picked.bg, picked.ink) < 4.5 && <p role="alert" className="mt-2 text-sm font-semibold text-rose-700">These words will be hard to read on this background. Pick a darker or lighter colour.</p>}
        </fieldset>
        <label className="text-sm font-semibold">Top bar<select className={input} value={header} onChange={(e) => setHeader(e.target.value)}>{HEADERS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
        <label className="text-sm font-semibold">Product layout<select className={input} value={layout} onChange={(e) => setLayout(e.target.value)}>{LAYOUTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
        <label className="text-sm font-semibold">Categories<select className={input} value={nav} onChange={(e) => setNav(e.target.value)}><option value="top">Across the top</option><option value="side">In a sidebar</option></select></label>
        <label className="text-sm font-semibold">Lettering<select className={input} value={font} onChange={(e) => setFont(e.target.value)}>{FONTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
        <label className="text-sm font-semibold">Corners<select className={input} value={corners} onChange={(e) => setCorners(e.target.value)}>{CORNERS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
        <label className="text-sm font-semibold">Animation<select className={input} value={motion} onChange={(e) => setMotion(e.target.value)}><option value="none">None</option><option value="gentle">Gentle: blocks fade in</option><option value="lively">Lively: bigger movement and card lift</option></select></label>
        <div className="text-sm font-semibold md:col-span-2">Home page order, drag to move
          <div className="mt-2 max-w-lg"><SortList items={sections} id={(s) => s} onChange={setSections} render={(s) => <span className="flex items-center justify-between gap-2">{SECTIONS[s]}{s !== "products" && <button type="button" className="text-xs font-medium text-slate-500 underline" onClick={() => setSections(sections.filter((x) => x !== s))}>Hide</button>}</span>} /></div>
          {hidden.length > 0 && <div className="mt-2 flex flex-wrap gap-2">{hidden.map((s) => <button type="button" key={s} className={ghost} onClick={() => setSections([...sections, s])}>Show {SECTIONS[s].toLowerCase()}</button>)}</div>}
        </div>
      </section>
      <section className={`${card} space-y-3`}>
        <h2 className="text-lg font-bold">Menu bar</h2>
        <p className="text-sm text-slate-500">Up to 8 items, drag to reorder. Pages marked for the menu appear after these.</p>
        <SortList items={menu} id={(m) => m.key} onChange={setMenu} render={(m) => <span className="flex flex-wrap gap-2"><input aria-label="Menu words" placeholder="Words" value={m.label} maxLength={30} onChange={(e) => setItem(m.key, "label", e.target.value)} className="min-w-0 flex-1 rounded-lg border border-slate-300 px-2 py-1.5 text-sm" /><input aria-label="Menu link" placeholder="/, #products, #contact or https://…" value={m.link} onChange={(e) => setItem(m.key, "link", e.target.value)} className="min-w-0 flex-[2] rounded-lg border border-slate-300 px-2 py-1.5 text-sm" /><button type="button" aria-label="Remove menu item" className={ghost} onClick={() => setMenu(menu.filter((x) => x.key !== m.key))}>×</button></span>} />
        {menu.length < 8 && <div className="flex flex-wrap gap-2">{[["Home", "/"], ["Shop", "#products"], ["Contact", "#contact"], ["", ""]].map(([label, link]) => <button type="button" key={label || "own"} className={ghost} onClick={() => setMenu([...menu, { label, link, key: `m${Date.now()}` }])}>Add {label || "your own"}</button>)}</div>}
      </section>
      <section className={`${card} grid gap-4 md:grid-cols-2`}>
        <h2 className="text-lg font-bold md:col-span-2">Pictures and logo</h2>
        <ImageDrop label="Logo" name="logo_url" value={logo} onChange={setLogo} />
        <ImageDrop label="Banner" name="banner_url" value={banner} onChange={setBanner} />
        <div className="md:col-span-2"><p className="mb-2 text-sm font-semibold">No logo yet? Make one</p><LogoMaker name={store.name} color={colour} onDone={setLogo} /></div>
      </section>
      <section className={`${card} grid gap-4 md:grid-cols-2`}>
        <h2 className="text-lg font-bold md:col-span-2">Business</h2>
        <Field label="Business name" name="name" defaultValue={store.name} required />
        <Field label="Headline" name="tagline" defaultValue={store.tagline ?? ""} maxLength={120} />
        <label className="text-sm font-semibold">Shop language<select name="language" className={input} defaultValue={store.language}>{Object.entries(LANGUAGES).map(([id, l]) => <option key={id} value={id}>{l.name}</option>)}</select><span className="mt-1 block text-xs font-normal text-slate-500">Buttons, cart and checkout. Write your own text in any language. Shoppers can switch.</span></label>
        <Field label="City" name="city" defaultValue={store.city ?? ""} />
        <Field label="WhatsApp number" name="whatsapp_number" defaultValue={store.whatsapp_number ?? ""} />
        <Field label="Email for order alerts" name="contact_email" type="email" defaultValue={store.contact_email ?? ""} />
        <Field label={`Delivery charge (${store.currency})`} name="shipping_fee" inputMode="decimal" defaultValue={fromMinor(store.shipping_fee)} required />
        <Field label="Free delivery for orders from" name="free_shipping_over" inputMode="decimal" defaultValue={fromMinor(store.free_shipping_over)} />
        <div className="md:col-span-2"><Field area label="About your business" name="about" defaultValue={store.about ?? ""} /></div>
      </section>
      <section className={`${card} grid gap-4`}>
        <h2 className="text-lg font-bold">Search (SEO)</h2>
        <Field label="Search title" name="seo_title" maxLength={70} defaultValue={store.seo_title ?? ""} placeholder="Handloom sarees in Jaipur | Sunrise Sarees" />
        <label className="block text-sm font-semibold text-slate-800">Search description<textarea name="seo_description" maxLength={170} rows={3} className={input} defaultValue={store.seo_description ?? ""} /></label>
        <Field label="Google Search Console code" name="google_verification" defaultValue={store.google_verification ?? ""} help="Only the code from the HTML tag option." />
        <label className="flex items-center gap-3 text-sm font-semibold"><input type="checkbox" name="is_published" defaultChecked={store.is_published} /> Store is open to the public</label>
      </section>
      <details className={card}>
        <summary className="cursor-pointer text-lg font-bold">For developers: custom styles (paid plans)</summary>
        <label className="mt-3 block text-sm font-semibold">CSS<textarea name="custom_css" rows={10} spellCheck={false} maxLength={10000} className={`${input} font-mono text-sm`} defaultValue={store.custom_css ?? ""} placeholder={"[data-storefront] h1 { text-transform: uppercase; }"} /></label>
        <p className="mt-1 text-xs text-slate-500">Useful hooks: [data-storefront], .site-block, #products, #contact and the colours var(--shop-accent), var(--shop-bg), var(--shop-ink). Outside files and scripts are not allowed. Each page&apos;s blocks can also be edited as code in the page builder.</p>
      </details>
      <div className="sticky bottom-20 z-10 lg:bottom-4"><button disabled={busy} className={`${primary} shadow-lg`}>Save changes</button></div>
    </form>
  );
}
