/** Turns the block list into an editor configuration, which also renders the public pages. */
import type { Config } from "@puckeditor/core";
import { BLOCKS, safeImage, safeLink, youtubeId, type Field } from "@/lib/site/blocks";
import type { Currency } from "@/lib/store/money";
import type { Product } from "@/lib/store/types";
import { ProductBrowser } from "./ProductBrowser";
import { Slideshow } from "./Slideshow";

export interface SiteMeta { products: Product[]; currency: Currency; base: string }

const to = (v: unknown, base: string) => { const l = safeLink(v); return l.startsWith("/") ? `${base}${l === "/" && base ? "" : l}` || "/" : l; };
const toneClass: Record<string, string> = { plain: "", card: "rounded-2xl bg-[var(--shop-card)] p-6 sm:p-10", accent: "rounded-2xl bg-[var(--shop-accent)] p-6 text-[var(--shop-on-accent)] sm:p-10" };
const centre = (a: string) => (a === "center" ? "text-center items-center" : "text-left items-start");

function Btn({ label, link, style = "solid", base, onAccent }: { label: React.ReactNode; link: string; style?: string; base: string; onAccent?: boolean }) {
  const cls = style === "text" ? "underline underline-offset-4"
    : style === "outline" ? "rounded-lg border-2 border-current px-5"
    : onAccent ? "rounded-lg bg-[var(--shop-on-accent)] px-5 text-[var(--shop-accent)]" : "rounded-lg bg-[var(--shop-accent)] px-5 text-[var(--shop-on-accent)]";
  const href = to(link, base);
  return <a href={href || undefined} rel={href.startsWith("https://") ? "nofollow noopener" : undefined} className={`inline-flex min-h-12 items-center font-semibold ${cls}`}>{label}</a>;
}

/** A picture, or in the editor a marked space for one. Visitors never see the empty space. */
function Pic({ src, alt, className, editing }: { src: unknown; alt?: string; className: string; editing: boolean }) {
  const url = safeImage(src);
  if (url) return <img src={url} alt={alt ?? ""} loading="lazy" className={`${className} object-cover`} />;
  return editing ? <div className={`${className} flex min-h-32 items-center justify-center border-2 border-dashed border-current/30 p-4 text-sm opacity-70`}>Click this block, then drop a picture on the right</div> : null;
}

const title = (v: React.ReactNode) => (v ? <h2 className="mb-4 text-2xl font-semibold tracking-tight">{v}</h2> : null);

const RENDER: Record<string, (p: any, meta: SiteMeta, editing: boolean) => React.ReactNode> = {
  Hero: (p, { base }, editing) => {
    const src = safeImage(p.image);
    const button = p.buttonLabel ? <div className="pt-1"><Btn label={p.buttonLabel} link={p.buttonLink} base={base} onAccent={p.tone === "accent"} /></div> : null;
    const words = (big = true) => (
      <div className={`flex max-w-2xl flex-col gap-3 sm:gap-4 ${centre(p.align)} ${p.align === "center" ? "mx-auto" : ""}`}>
        <h1 className={`whitespace-pre-line text-balance font-semibold leading-[1.08] tracking-tight ${big ? "text-[2rem] sm:text-5xl" : "text-2xl sm:text-4xl"}`}>{p.title}</h1>
        <p className="whitespace-pre-line text-base leading-relaxed opacity-85 sm:text-lg">{p.text}</p>
        {button}
      </div>
    );
    const pic = (cls: string) => <Pic src={p.image} editing={editing} className={cls} />;
    // A shade behind the words keeps them readable on any photograph the owner uploads.
    const over = (height: string, big: boolean) => (
      <div className={`relative -mx-4 flex items-end overflow-hidden bg-neutral-900 p-5 text-white sm:mx-0 sm:rounded-2xl sm:p-10 ${height}`}>
        <img src={src} alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/10" />
        <div className="relative w-full">{words(big)}</div>
      </div>
    );
    if (p.layout === "behind" && src) return over("min-h-[440px] sm:min-h-[500px]", true);
    if (p.layout === "compact" && src) return over("min-h-[260px] sm:min-h-[340px]", false);
    if (p.layout === "profile") return <div className="space-y-4">{pic("-mx-4 aspect-[16/10] w-[calc(100%+2rem)] max-w-none sm:mx-0 sm:aspect-[3/1] sm:w-full sm:rounded-2xl")}<div className="border-b border-[var(--shop-ink)]/10 pb-4">{words(false)}</div></div>;
    if (p.layout === "editorial") return <div className="space-y-8 pt-4 text-center">{words(true)}{pic("mx-auto aspect-[4/5] w-full max-w-md rounded-t-[999px] sm:aspect-[16/9] sm:max-w-none sm:rounded-2xl")}</div>;
    if (p.layout === "poster") return <div className="-mx-4 sm:mx-0"><div className={`bg-[var(--shop-accent)] px-5 py-10 text-[var(--shop-on-accent)] sm:rounded-t-2xl sm:px-10 sm:py-16`}><h1 className="whitespace-pre-line text-balance text-[3rem] font-bold leading-[0.95] tracking-tight sm:text-8xl">{p.title}</h1><div className="mt-5 flex flex-wrap items-end justify-between gap-4"><p className="max-w-md text-lg">{p.text}</p>{p.buttonLabel ? <Btn label={p.buttonLabel} link={p.buttonLink} base={base} onAccent /> : null}</div></div>{pic("aspect-[16/10] w-full sm:aspect-[3/1] sm:rounded-b-2xl")}</div>;
    if (p.layout === "split") return <div className="-mx-4 grid sm:mx-0 sm:overflow-hidden sm:rounded-2xl md:grid-cols-2">{pic("aspect-square w-full md:order-2 md:aspect-auto md:h-full md:min-h-[460px]")}<div className="flex items-center bg-[var(--shop-accent)] p-6 text-[var(--shop-on-accent)] sm:p-12"><div className="flex flex-col items-start gap-4"><h1 className="whitespace-pre-line text-balance text-4xl font-semibold leading-[1.05] sm:text-5xl">{p.title}</h1><p className="text-lg opacity-90">{p.text}</p>{p.buttonLabel ? <Btn label={p.buttonLabel} link={p.buttonLink} base={base} onAccent /> : null}</div></div></div>;
    if (p.layout === "tiles") return <div className="grid grid-cols-2 gap-2 pt-2 sm:gap-3 md:grid-cols-4 md:grid-rows-[auto_auto]">{pic("col-span-2 aspect-[4/3] w-full rounded-2xl md:order-2 md:row-span-2 md:aspect-auto md:h-full md:min-h-[420px]")}<div className="col-span-2 rounded-2xl bg-[var(--shop-card)] p-5 sm:p-8"><h1 className="whitespace-pre-line text-balance text-3xl font-semibold leading-[1.08] sm:text-5xl">{p.title}</h1></div><div className="rounded-2xl bg-[var(--shop-card)] p-4 text-sm leading-relaxed sm:p-6 sm:text-base">{p.text}</div><a href={to(p.buttonLink, base) || undefined} className="flex min-h-24 items-end rounded-2xl bg-[var(--shop-accent)] p-4 text-lg font-semibold text-[var(--shop-on-accent)] sm:p-6">{p.buttonLabel}</a></div>;
    if (p.layout === "circle") return <div className="grid items-center gap-6 pt-6 text-center md:grid-cols-2 md:text-left">{pic("mx-auto aspect-square w-4/5 max-w-sm rounded-full border-[10px] border-[var(--shop-card)] md:order-2")}<div className="flex flex-col items-center gap-4 md:items-start"><h1 className="whitespace-pre-line text-balance text-4xl font-semibold leading-[1.08] sm:text-5xl">{p.title}</h1><p className="max-w-md text-lg opacity-85">{p.text}</p>{button}</div></div>;
    if (p.layout === "float") return <div className="-mx-4 sm:mx-0">{pic("aspect-[4/5] w-full sm:aspect-[21/9] sm:rounded-2xl")}<div className="relative z-10 mx-4 -mt-24 rounded-2xl bg-[var(--shop-bg)] p-5 shadow-xl sm:mx-10 sm:max-w-lg sm:p-8">{words(false)}</div></div>;
    if (p.layout === "type") return <div className="border-b border-[var(--shop-ink)]/20 py-10 sm:py-20"><h1 className="max-w-[14ch] whitespace-pre-line text-[2.75rem] font-semibold leading-[1] tracking-tight sm:text-8xl">{p.title}</h1><div className="mt-6 flex flex-wrap items-end justify-between gap-4"><p className="max-w-md text-lg text-[var(--shop-soft)]">{p.text}</p>{button}</div></div>;
    if (p.layout === "below") return <div className={`${toneClass[p.tone]} space-y-8 py-4`}>{words()}{pic("aspect-[4/3] w-full rounded-2xl sm:aspect-[2/1]")}</div>;
    return <div className={`${toneClass[p.tone]} grid items-center gap-6 md:grid-cols-2 md:gap-10`}><div className="order-2 md:order-1">{words()}</div>{pic("order-1 aspect-[4/3] w-full rounded-2xl md:order-2")}</div>;
  },
  Heading: (p) => <h2 className={`font-semibold tracking-tight ${p.size === "large" ? "text-4xl" : "text-2xl"} ${p.align === "center" ? "text-center" : ""}`}>{p.text}</h2>,
  Text: (p) => <div className={`${toneClass[p.tone]} ${p.align === "center" ? "text-center" : ""}`}><div className={`max-w-2xl whitespace-pre-line text-lg leading-relaxed ${p.align === "center" ? "mx-auto" : ""}`}>{p.text}</div></div>,
  Picture: (p, { base }, editing) => {
    const pic = <Pic src={p.image} alt={String(p.alt ?? "")} editing={editing} className={`w-full rounded-2xl ${p.shape === "wide" ? "aspect-[2/1]" : p.shape === "square" ? "mx-auto aspect-square max-w-xl" : ""}`} />;
    return <figure>{safeLink(p.link) ? <a href={to(p.link, base)}>{pic}</a> : pic}{p.caption ? <figcaption className="mt-2 text-center text-sm text-[var(--shop-soft)]">{p.caption}</figcaption> : null}</figure>;
  },
  PictureText: (p, { base }, editing) => {
    const has = safeImage(p.image) || editing;
    return <div className={has ? "grid items-center gap-8 md:grid-cols-2" : ""}><Pic src={p.image} editing={editing} className={`aspect-[4/3] w-full rounded-2xl ${p.side === "right" ? "md:order-2" : ""}`} /><div>{title(p.title)}<p className="whitespace-pre-line leading-relaxed text-[var(--shop-soft)]">{p.text}</p>{p.buttonLabel ? <div className="mt-5"><Btn label={p.buttonLabel} link={p.buttonLink} base={base} /></div> : null}</div></div>;
  },
  Buttons: (p, { base }) => <div className={`flex flex-wrap items-center gap-4 ${p.align === "center" ? "justify-center" : ""}`}>{p.items.map((b: any, i: number) => <Btn key={i} label={b.label} link={b.link} style={b.style} base={base} />)}</div>,
  Products: (p, meta) => <ProductBrowser title={p.title} layout={p.layout} category={String(p.category ?? "")} search={p.search} filter={p.filter} products={meta.products} currency={meta.currency} base={meta.base} />,
  Features: (p) => <section>{title(p.title)}<dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{p.items.map((f: any, i: number) => <div key={i} className="rounded-2xl bg-[var(--shop-card)] p-5"><dt className="font-semibold">{f.title}</dt><dd className="mt-1 whitespace-pre-line text-[var(--shop-soft)]">{f.text}</dd></div>)}</dl></section>,
  Gallery: (p, _m, editing) => (editing || p.items.some((g: any) => safeImage(g.image)) ? <section>{title(p.title)}<div className="grid grid-cols-2 gap-3 md:grid-cols-3">{p.items.map((g: any, i: number) => <Pic key={i} src={g.image} alt={String(g.alt ?? "")} editing={editing} className="aspect-square w-full rounded-xl" />)}</div></section> : null),
  Slideshow: (p, _m, editing) => { const slides = p.items.flatMap((s: any) => (safeImage(s.image) ? [{ image: safeImage(s.image), caption: s.caption }] : [])); return slides.length ? <Slideshow slides={slides} /> : editing ? <p className="rounded-xl border-2 border-dashed border-current/30 p-6 text-sm opacity-70">Click this block, then add pictures on the right</p> : null; },
  MovingStrip: (p) => <div className={`site-strip overflow-hidden whitespace-nowrap py-3 text-lg font-semibold ${p.tone === "plain" ? "" : p.tone === "card" ? "rounded-xl bg-[var(--shop-card)]" : "rounded-xl bg-[var(--shop-accent)] text-[var(--shop-on-accent)]"}`}><div className="flex w-max">{[0, 1].map((half) => <div key={half} aria-hidden={half === 1} className="flex">{[0, 1, 2, 3].map((i) => <span key={i} aria-hidden={i > 0} className="px-6">{p.text}</span>)}</div>)}</div></div>,
  PriceList: (p) => <section id="prices" className="scroll-mt-4">{title(p.title)}<ul className="divide-y divide-[var(--shop-ink)]/10 rounded-2xl bg-[var(--shop-card)] px-5">{p.items.map((r: any, i: number) => <li key={i} className="flex items-baseline justify-between gap-4 py-4"><div><p className="font-medium">{r.name}</p><p className="text-sm text-[var(--shop-soft)]">{r.detail}</p></div><p className="shrink-0 font-semibold tabular-nums">{r.price}</p></li>)}</ul></section>,
  Questions: (p) => <section className="max-w-3xl">{title(p.title)}<div className="space-y-2">{p.items.map((f: any, i: number) => <details key={i} open={i === 0} className="rounded-xl bg-[var(--shop-card)] p-4"><summary className="cursor-pointer font-medium">{f.q}</summary><p className="mt-2 whitespace-pre-line text-[var(--shop-soft)]">{f.a}</p></details>)}</div></section>,
  Video: (p, _m, editing) => {
    const id = youtubeId(p.url);
    if (!id) return editing ? <p className="rounded-xl border-2 border-dashed border-current/30 p-6 text-sm opacity-70">Paste a YouTube link on the right</p> : null;
    return <section>{title(p.title)}<iframe className="aspect-video w-full rounded-2xl" src={`https://www.youtube-nocookie.com/embed/${id}`} title={String(p.title || "Video")} allow="encrypted-media; picture-in-picture" allowFullScreen loading="lazy" /></section>;
  },
  Contact: (p) => <section id="contact" className="scroll-mt-4 rounded-2xl bg-[var(--shop-card)] p-6">{title(p.title)}<div className="grid gap-4 sm:grid-cols-2"><p className="whitespace-pre-line">{p.address}</p><p className="whitespace-pre-line">{p.hours}</p></div><div className="mt-4 flex flex-wrap gap-4 font-semibold underline">{p.phone ? <a href={safeLink(`tel:${String(p.phone)}`) || undefined}>{p.phone}</a> : null}{p.email ? <a href={safeLink(`mailto:${String(p.email)}`) || undefined}>{p.email}</a> : null}{safeLink(p.mapLink) ? <a href={safeLink(p.mapLink)} rel="nofollow noopener">Open map</a> : null}</div></section>,
  Banner: (p, { base }) => { const body = <p className="rounded-xl bg-[var(--shop-accent)] px-4 py-3 text-center font-semibold text-[var(--shop-on-accent)]">{p.text}</p>; return safeLink(p.link) ? <a href={to(p.link, base)} className="block">{body}</a> : body; },
  Space: (p) => <div className={`flex items-center ${p.size === "small" ? "h-4" : p.size === "large" ? "h-24" : "h-12"}`}>{p.line === "yes" && <hr className="w-full border-[var(--shop-ink)]/15" />}</div>,
};

const INLINE = new Set(["title", "text", "heading", "caption", "q", "a", "name", "detail", "price", "label", "buttonLabel", "address", "hours"]);

export type ImageField = (label: string) => any;

function puckField(key: string, f: Field, image?: ImageField): any {
  if (f.kind === "select") return { type: "select", label: f.label, options: f.options.map(([value, label]) => ({ value, label })) };
  if (f.kind === "image") return image ? image(f.label) : { type: "text", label: f.label };
  if (f.kind === "list") return { type: "array", label: f.label, defaultItemProps: f.item, max: 24, getItemSummary: (it: any, i: number) => (typeof (it.label ?? it.title ?? it.name ?? it.q) === "string" ? it.label ?? it.title ?? it.name ?? it.q : `Item ${(i ?? 0) + 1}`), arrayFields: Object.fromEntries(Object.entries(f.fields).map(([k, v]) => [k, puckField(k, v, image)])) };
  return { type: f.kind === "area" ? "textarea" : "text", label: f.label, ...(f.kind !== "link" && INLINE.has(key) ? { contentEditable: true } : {}) };
}

const GROUPS = { start: { title: "Openings", components: ["Hero", "Banner"] }, sell: { title: "Selling", components: ["Products", "PriceList"] }, words: { title: "Words and buttons", components: ["Heading", "Text", "Buttons", "Features", "Questions"] }, media: { title: "Pictures and video", components: ["Picture", "PictureText", "Gallery", "Slideshow", "MovingStrip", "Video"] }, more: { title: "Other", components: ["Contact", "Space"] } };

export function siteConfig(image?: ImageField): Config {
  return {
    categories: GROUPS,
    components: Object.fromEntries(Object.entries(BLOCKS).map(([type, spec]) => [type, {
      label: spec.label,
      fields: Object.fromEntries(Object.entries(spec.fields).map(([k, f]) => [k, puckField(k, f, image)])),
      defaultProps: spec.defaults,
      render: ({ puck, ...props }: any) => <div className={puck.isEditing ? "py-4" : "site-block py-3 sm:py-5"}>{RENDER[type](props, puck.metadata as SiteMeta, !!puck.isEditing)}</div>,
    }])),
  } as Config;
}
