/**
 * Every block a page can be made of, described once. The editor's fields, the server's
 * checks and the guide an AI assistant reads are all derived from this list, so they
 * cannot drift apart. Blocks hold text and links only: no HTML and no scripts.
 */
import { z } from "zod";

export type Field =
  | { kind: "text" | "area" | "link" | "image"; label: string }
  | { kind: "select"; label: string; options: readonly (readonly [string, string])[] }
  | { kind: "list"; label: string; fields: Record<string, Field>; item: Record<string, string> };

export interface BlockSpec { label: string; help: string; fields: Record<string, Field>; defaults: Record<string, unknown> }
export interface Block { type: string; props: Record<string, any> }
export interface SiteData { content: Block[]; root: { props: Record<string, unknown> } }

const t = (label: string): Field => ({ kind: "text", label });
const a = (label: string): Field => ({ kind: "area", label });
const link = (label: string): Field => ({ kind: "link", label });
const img = (label: string): Field => ({ kind: "image", label });
const pick = (label: string, ...options: [string, string][]): Field => ({ kind: "select", label, options });
const list = (label: string, fields: Record<string, Field>, item: Record<string, string>): Field => ({ kind: "list", label, fields, item });
const align = pick("Text position", ["left", "Left"], ["center", "Centre"]);
const tone = pick("Background", ["plain", "Page colour"], ["card", "Soft panel"], ["accent", "Your button colour"]);
const buttonStyle = pick("Style", ["solid", "Filled"], ["outline", "Outline"], ["text", "Plain link"]);

export const BLOCKS: Record<string, BlockSpec> = {
  Hero: {
    label: "Big opening", help: "The first thing visitors see: a headline, a line of text, a button and a picture.",
    fields: { title: a("Headline"), text: a("Text"), image: img("Picture"), buttonLabel: t("Button words"), buttonLink: link("Button goes to"), layout: pick("Style", ["side", "Picture beside the text"], ["behind", "Words over a full picture"], ["compact", "Short banner"], ["profile", "Restaurant: picture, then name"], ["editorial", "Magazine: centred words, tall picture"], ["below", "Picture below the text"], ["poster", "Poster: giant words on your colour"], ["split", "Half colour, half picture"], ["tiles", "Picture and words in tiles"], ["circle", "Round picture"], ["float", "Words on a card over the picture"], ["type", "Words only, large"]), align, tone },
    defaults: { title: "Write your headline", text: "Say what you sell and who it is for.", image: "", buttonLabel: "Shop now", buttonLink: "#products", layout: "side", align: "left", tone: "plain" },
  },
  Heading: { label: "Heading", help: "A section title.", fields: { text: t("Heading"), size: pick("Size", ["large", "Large"], ["medium", "Medium"]), align }, defaults: { text: "Section title", size: "medium", align: "left" } },
  Text: { label: "Text", help: "A paragraph or more.", fields: { text: a("Text"), align, tone }, defaults: { text: "Write something about your business.", align: "left", tone: "plain" } },
  Picture: { label: "Picture", help: "One picture, with an optional caption.", fields: { image: img("Picture"), alt: t("Describe the picture"), caption: t("Caption"), link: link("Opens"), shape: pick("Shape", ["wide", "Wide"], ["square", "Square"], ["natural", "As uploaded"]) }, defaults: { image: "", alt: "", caption: "", link: "", shape: "wide" } },
  PictureText: { label: "Picture and text", help: "A picture next to a short story.", fields: { image: img("Picture"), title: t("Title"), text: a("Text"), buttonLabel: t("Button words"), buttonLink: link("Button goes to"), side: pick("Picture side", ["left", "Left"], ["right", "Right"]) }, defaults: { image: "", title: "Our story", text: "Tell visitors what makes your work yours.", buttonLabel: "", buttonLink: "", side: "left" } },
  Buttons: { label: "Buttons", help: "One or more buttons.", fields: { items: list("Buttons", { label: t("Words"), link: link("Goes to"), style: buttonStyle }, { label: "Button", link: "#products", style: "solid" }), align }, defaults: { items: [{ label: "Shop now", link: "#products", style: "solid" }], align: "left" } },
  Products: {
    label: "Products", help: "Your products with Add to cart. They come from the Products tab.",
    fields: { title: t("Title"), layout: pick("Product style", ["grid", "Cards"], ["large", "Large pictures"], ["market", "Marketplace, compact"], ["menu", "Menu list by category"], ["rows", "Picture beside name"], ["overlay", "Name on the picture"], ["rail", "Swipe sideways"], ["bento", "First one big"], ["circle", "Round pictures"], ["frame", "Framed, gallery"], ["table", "Price table"]), category: t("Only this category (empty for all)"), search: pick("Search box", ["yes", "Show"], ["no", "Hide"]), filter: pick("Categories", ["top", "Buttons across the top"], ["tabs", "Underlined tabs"], ["circles", "Round icons"], ["side", "In a sidebar"], ["none", "Hide"]) },
    defaults: { title: "Products", layout: "grid", category: "", search: "no", filter: "top" },
  },
  Features: { label: "Points", help: "Two to six short reasons to buy from you.", fields: { title: t("Title"), items: list("Points", { title: t("Title"), text: a("Text") }, { title: "A reason", text: "Explain it in one line." }) }, defaults: { title: "Why us", items: [{ title: "First point", text: "Explain it in one line." }, { title: "Second point", text: "Explain it in one line." }] } },
  Gallery: { label: "Photo gallery", help: "Several pictures in a grid.", fields: { title: t("Title"), items: list("Pictures", { image: img("Picture"), alt: t("Describe the picture") }, { image: "", alt: "" }) }, defaults: { title: "Gallery", items: [{ image: "", alt: "" }, { image: "", alt: "" }, { image: "", alt: "" }] } },
  Slideshow: { label: "Moving pictures", help: "Pictures that change by themselves. Visitors can pause them.", fields: { items: list("Pictures", { image: img("Picture"), caption: t("Caption") }, { image: "", caption: "" }) }, defaults: { items: [{ image: "", caption: "" }, { image: "", caption: "" }] } },
  MovingStrip: { label: "Scrolling line", help: "A line of words that moves across the screen.", fields: { text: t("Words"), tone }, defaults: { text: "Write your scrolling line", tone: "accent" } },
  PriceList: { label: "Price list", help: "Services or packages with prices, for salons, classes and repairs.", fields: { title: t("Title"), items: list("Rows", { name: t("Name"), detail: t("Detail"), price: t("Price") }, { name: "Service", detail: "", price: "" }) }, defaults: { title: "Prices", items: [{ name: "Service one", detail: "What is included", price: "Add price" }] } },
  Questions: { label: "Questions and answers", help: "Answer what customers ask often.", fields: { title: t("Title"), items: list("Questions", { q: t("Question"), a: a("Answer") }, { q: "Your question", a: "Your answer" }) }, defaults: { title: "Questions", items: [{ q: "How long does delivery take?", a: "Write your answer." }] } },
  Video: { label: "YouTube video", help: "Paste a YouTube link.", fields: { title: t("Title"), url: link("YouTube link") }, defaults: { title: "", url: "" } },
  Contact: { label: "Contact", help: "Address, opening hours and ways to reach you.", fields: { title: t("Title"), address: a("Address"), hours: a("Opening hours"), phone: t("Phone"), email: t("Email"), mapLink: link("Map link") }, defaults: { title: "Visit or call", address: "Your address", hours: "Your opening hours", phone: "", email: "", mapLink: "" } },
  Banner: { label: "Announcement strip", help: "A short notice, like an offer or a holiday.", fields: { text: t("Notice"), link: link("Opens") }, defaults: { text: "Write your notice", link: "" } },
  Space: { label: "Space or line", help: "Room between blocks.", fields: { size: pick("Height", ["small", "Small"], ["medium", "Medium"], ["large", "Large"]), line: pick("Line", ["no", "None"], ["yes", "Show"]) }, defaults: { size: "medium", line: "no" } },
};

const LINK = /^(https:\/\/[^\s"'<>\\]+|\/(?![\/\\])[^\s"'<>\\]*|#[\w-]*|tel:\+?[\d -]+|mailto:[^\s"'<>\\]+)$/;
export const safeLink = (v: unknown) => (typeof v === "string" && LINK.test(v) ? v : "");
export const safeImage = (v: unknown) => (typeof v === "string" && /^(https:\/\/[^\s"'<>\\]+|\/art\/[a-z0-9-]+\.svg|\/photos\/[a-z0-9-]+\.jpg)$/.test(v) ? v : "");

export function youtubeId(url: unknown): string | null {
  const m = /^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})(?![\w-])/.exec(String(url ?? ""));
  return m ? m[1] : null;
}

function fieldSchema(f: Field): z.ZodTypeAny {
  if (f.kind === "list") return z.array(z.object(Object.fromEntries(Object.entries(f.fields).map(([k, v]) => [k, fieldSchema(v).default(f.item[k] ?? "")])))).max(24);
  if (f.kind === "select") return z.enum(f.options.map((o) => o[0]) as [string, ...string[]]);
  if (f.kind === "link") return z.string().max(600).refine((v) => !v || safeLink(v), "Links must start with https://, /, #, tel: or mailto:");
  if (f.kind === "image") return z.string().max(600).refine((v) => !v || safeImage(v), "Picture addresses must start with https://");
  return z.string().max(f.kind === "area" ? 5000 : 200);
}

const SCHEMAS = Object.fromEntries(Object.entries(BLOCKS).map(([type, spec]) => [
  type, z.object(Object.fromEntries(Object.entries(spec.fields).map(([k, f]) => [k, fieldSchema(f).default(spec.defaults[k])]))),
]));

export const MAX_BLOCKS = 60;

/** Checks a page from the editor or an assistant. Unknown settings are dropped, missing ones filled. */
export function parseSite(input: unknown): { ok: true; data: SiteData } | { ok: false; error: string } {
  const content = (input as any)?.content;
  if (!Array.isArray(content)) return { ok: false, error: "A page needs a list called content." };
  if (content.length > MAX_BLOCKS) return { ok: false, error: `A page can have up to ${MAX_BLOCKS} blocks.` };
  const seen = new Set<string>();
  const blocks: Block[] = [];
  for (const [i, raw] of content.entries()) {
    const type = String(raw?.type ?? "");
    if (!Object.hasOwn(BLOCKS, type)) return { ok: false, error: `Block ${i + 1}: unknown type "${type}". Use one of ${Object.keys(BLOCKS).join(", ")}.` };
    const parsed = SCHEMAS[type].safeParse(raw.props ?? {});
    if (!parsed.success) return { ok: false, error: `Block ${i + 1} (${type}), ${parsed.error.issues[0].path.join(".")}: ${parsed.error.issues[0].message}` };
    let id = typeof raw.props?.id === "string" && /^[\w-]{1,80}$/.test(raw.props.id) ? raw.props.id : "";
    if (!id || seen.has(id)) id = `${type}-${i}-${Math.random().toString(36).slice(2, 8)}`;
    seen.add(id);
    blocks.push({ type, props: { ...parsed.data, id } });
  }
  const data = { content: blocks, root: { props: {} } };
  return JSON.stringify(data).length > 200_000 ? { ok: false, error: "This page is too large." } : { ok: true, data };
}

export const makeSite = (blocks: [string, Record<string, unknown>?][]): SiteData => {
  const r = parseSite({ content: blocks.map(([type, props], i) => ({ type, props: { ...BLOCKS[type].defaults, ...props, id: `${type}-${i}` } })) });
  if (!r.ok) throw new Error(r.error);
  return r.data;
};

/** Plain description of the blocks, for an assistant that edits pages. */
export const blockGuide = () => Object.entries(BLOCKS).map(([type, s]) => ({
  type, use: s.help,
  props: Object.fromEntries(Object.entries(s.fields).map(([k, f]) => [k, f.kind === "select" ? f.options.map((o) => o[0]).join(" | ") : f.kind === "list" ? { listOf: Object.keys(f.fields) } : f.kind])),
  example: s.defaults,
}));

const SAMPLE = /^(Write |Say what |Tell visitors |Your address$|Your opening hours$|Your question$|Your answer$|Add price$|First point$|Second point$|Service one$|Explain it )/;

/** Sample words still on a page, so an owner is warned before visitors read them. */
export function sampleText(data: SiteData): string[] {
  const found = new Set<string>();
  const walk = (v: unknown) => {
    if (typeof v === "string") { if (SAMPLE.test(v)) found.add(v); }
    else if (v && typeof v === "object") Object.values(v).forEach(walk);
  };
  data.content.forEach((b) => walk(b.props));
  return [...found];
}

/** The version safe to show on day one: blocks that still hold sample words are left out. */
export function readyVersion(data: SiteData): SiteData {
  const content = data.content.filter((b) => !sampleText({ content: [b], root: { props: {} } }).length);
  const hasPrices = content.some((b) => b.type === "PriceList");
  return { ...data, content: content.map((b) => (!hasPrices && b.props.buttonLink === "#prices" ? { ...b, props: { ...b.props, buttonLink: "#contact", buttonLabel: "Contact us" } } : b)) };
}
