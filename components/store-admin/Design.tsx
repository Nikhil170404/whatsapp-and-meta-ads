"use client";

import { useState } from "react";
import { fromMinor } from "@/lib/store/money";
import { CORNERS, FONTS, LAYOUTS, SECTIONS, TEMPLATES, THEMES, themeFor } from "@/lib/store/themes";
import type { OwnerStore } from "@/lib/store/types";
import { ImageDrop } from "./ImageDrop";
import { LogoMaker } from "./LogoMaker";
import { SortList } from "./SortList";
import { Field, card, formValues, ghost, input, primary, useSave } from "./ui";

export function Design({ store }: { store: OwnerStore }) {
  const { busy, save } = useSave();
  const [theme, setTheme] = useState(store.theme);
  const [accent, setAccent] = useState(store.accent_color ?? "");
  const [layout, setLayout] = useState(store.layout);
  const [nav, setNav] = useState(store.category_nav);
  const [motion, setMotion] = useState(store.motion);
  const [font, setFont] = useState(store.font);
  const [corners, setCorners] = useState(store.corners);
  const [sections, setSections] = useState(store.sections);
  const [logo, setLogo] = useState(store.logo_url ?? "");
  const [banner, setBanner] = useState(store.banner_url ?? "");
  const hidden = Object.keys(SECTIONS).filter((s) => !sections.includes(s));
  const colour = themeFor(theme, accent).accent;

  return (
    <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); const v = formValues(e.currentTarget); save("/api/store", "PATCH", { ...v, theme, layout, category_nav: nav, motion, font, corners, sections, accent_color: accent, is_published: v.is_published === "on" }); }}>
      {store.home_blocks && <p className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">Your home page is made in the page builder, so the home page order and product layout below do not change it. Colours still apply.</p>}
      <section className={`${card} space-y-4`}>
        <h2 className="text-lg font-bold">Quick looks</h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          {TEMPLATES.map((t) => {
            const c = themeFor(t.theme);
            const on = theme === t.theme && layout === t.layout && nav === t.category_nav;
            return (
              <button type="button" key={t.id} aria-pressed={on} onClick={() => { setTheme(t.theme); setLayout(t.layout); setNav(t.category_nav); setSections(t.sections); setAccent(""); }} className={`rounded-xl border-2 p-3 text-left ${on ? "border-slate-900" : "border-slate-200"}`}>
                <span aria-hidden className="flex h-20 gap-1.5 rounded-lg p-2" style={{ background: c.bg }}>
                  {t.category_nav === "side" && <span className="w-3 rounded" style={{ background: c.card }} />}
                  <span className={`grid flex-1 gap-1.5 ${t.layout === "grid" ? "grid-cols-3" : t.layout === "showcase" ? "grid-cols-2" : "grid-cols-1"}`}>
                    {Array.from({ length: t.layout === "menu" ? 3 : t.layout === "grid" ? 6 : 2 }, (_, i) => <span key={i} className="flex items-end rounded p-1" style={{ background: c.card }}><span className="h-1.5 w-full rounded" style={{ background: c.accent }} /></span>)}
                  </span>
                </span>
                <span className="mt-2 block text-sm font-bold">{t.name}</span><span className="block text-xs text-slate-500">{t.use}</span>
              </button>
            );
          })}
        </div>
      </section>
      <section className={`${card} grid gap-4 md:grid-cols-2`}>
        <h2 className="text-lg font-bold md:col-span-2">Colour and layout</h2>
        <div role="radiogroup" aria-label="Theme" className="flex flex-wrap gap-2 md:col-span-2">
          {THEMES.map((t) => <button type="button" role="radio" aria-checked={theme === t.id} key={t.id} onClick={() => setTheme(t.id)} style={{ background: t.bg, color: t.ink }} className={`min-h-12 rounded-xl border-2 px-4 text-sm font-bold ${theme === t.id ? "border-slate-900" : "border-slate-200"}`}><span aria-hidden className="mr-2 inline-block h-3 w-3 rounded-full" style={{ background: t.accent }} />{t.name}</button>)}
        </div>
        <div className="text-sm font-semibold">Button colour
          <div className="mt-1 flex items-center gap-3"><input type="color" aria-label="Button colour" className="h-11 w-16" value={colour} onChange={(e) => setAccent(e.target.value)} />{accent && <button type="button" className={ghost} onClick={() => setAccent("")}>Use theme colour</button>}</div>
        </div>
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
