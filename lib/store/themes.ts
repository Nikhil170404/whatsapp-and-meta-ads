export interface Theme { id: string; name: string; bg: string; card: string; ink: string; soft: string; accent: string; onAccent: string }

type Row = [id: string, name: string, bg: string, card: string, ink: string, soft: string, accent: string, onAccent: string];

const ROWS: Row[] = [
  ["clean", "Clean", "#ffffff", "#f4f5f4", "#111714", "#55605a", "#0f7a45", "#ffffff"],
  ["midnight", "Midnight", "#0e1116", "#181d25", "#f4f6f8", "#a9b2bd", "#7cc4ff", "#07121c"],
  ["saffron", "Saffron", "#fffaf2", "#fdeed6", "#2b1d0e", "#6e5a41", "#b4530a", "#ffffff"],
  ["rose", "Rose", "#fff8f9", "#fbe9ed", "#2c1218", "#75525a", "#a8224a", "#ffffff"],
  ["luxe", "Black and gold", "#12100d", "#1e1a14", "#f6efe2", "#bfb29b", "#d9b56b", "#1b1406"],
  ["ink", "Ink", "#ffffff", "#f2f2f2", "#0a0a0a", "#555555", "#0a0a0a", "#ffffff"],
  ["cobalt", "Cobalt", "#ffffff", "#eef2fd", "#0d1638", "#4a5578", "#1f4fd1", "#ffffff"],
  ["ocean", "Ocean", "#f4fafb", "#e3f1f3", "#07272d", "#436067", "#0b6e75", "#ffffff"],
  ["forest", "Forest", "#f6f5ee", "#eae7d8", "#17261b", "#52604f", "#2f5b3a", "#ffffff"],
  ["mint", "Mint", "#f3fbf6", "#e0f4e8", "#0c2a1a", "#3f6150", "#12784a", "#ffffff"],
  ["tomato", "Tomato", "#fffdfb", "#fdede8", "#2a100b", "#70514a", "#c22f16", "#ffffff"],
  ["plum", "Plum", "#fbf7fc", "#f2e8f5", "#251029", "#654e6b", "#73358a", "#ffffff"],
  ["sand", "Sand", "#f7f2ea", "#ede4d5", "#2a2218", "#655a4a", "#7a5c32", "#ffffff"],
  ["terracotta", "Terracotta", "#fbf4ef", "#f4e3d8", "#2e170d", "#6f5447", "#a8472a", "#ffffff"],
  ["cocoa", "Cocoa", "#1d1411", "#2b1f1a", "#f7ece4", "#c3ad9f", "#e0a06a", "#241207"],
  ["berry", "Berry", "#1c0d18", "#2b1625", "#fbeaf4", "#cba8bf", "#ff8ac2", "#2b0518"],
  ["lime", "Volt", "#0c0e0b", "#181c15", "#f2f7ea", "#abb59e", "#c6f24e", "#131a02"],
  ["navy", "Navy", "#0b1530", "#142247", "#eef2ff", "#a9b6dc", "#ffcf5c", "#211800"],
  ["emerald", "Emerald", "#06231b", "#0d3328", "#ecf8f2", "#9fc4b4", "#e8c46a", "#201702"],
  ["sky", "Sky", "#f5f9ff", "#e6f0ff", "#0b1c33", "#47596f", "#0b62c4", "#ffffff"],
  ["lavender", "Lavender", "#f8f6ff", "#ede9fe", "#1c1638", "#565077", "#4b36b8", "#ffffff"],
  ["olive", "Olive", "#fafaf2", "#efefdc", "#23240f", "#5c5e42", "#5e6416", "#ffffff"],
  ["slate", "Slate", "#f6f7f9", "#e9ecf0", "#151a22", "#505a69", "#33415c", "#ffffff"],
  ["sunny", "Sunflower", "#fffbea", "#fdf1bf", "#241d03", "#655a24", "#241d03", "#ffe45c"],
];

export const THEMES: Theme[] = ROWS.map(([id, name, bg, card, ink, soft, accent, onAccent]) => ({ id, name, bg, card, ink, soft, accent, onAccent }));

export const isThemeId = (id: unknown) => THEMES.some((t) => t.id === id);
export const isHex = (v: unknown): v is string => typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v);

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

export function luminance(hex: string): number {
  const [r, g, b] = rgb(hex).map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Black or white, whichever is readable on the given #rrggbb colour. */
export const readableOn = (hex: string) => (luminance(hex) > 0.179 ? "#000000" : "#ffffff");

export const mix = (a: string, b: string, share: number) => `#${rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * share).toString(16).padStart(2, "0")).join("")}`;

export interface Colours { accent?: string | null; bg?: string | null; ink?: string | null }

/** A palette, with any of the owner's own colours laid over it. */
export function themeFor(id: string | null | undefined, accent?: string | null, bg?: string | null, ink?: string | null): Theme {
  let t = THEMES.find((x) => x.id === id) ?? THEMES[0];
  if (isHex(bg) || isHex(ink)) {
    const back = isHex(bg) ? bg : t.bg;
    // Without a chosen text colour, take whichever of black or white can be read on the background.
    const text = isHex(ink) ? ink : contrast(back, t.ink) >= 7 ? t.ink : readableOn(back);
    t = { ...t, bg: back, ink: text, card: mix(back, text, 0.06), soft: mix(text, back, 0.28) };
  }
  return isHex(accent) ? { ...t, accent, onAccent: readableOn(accent) } : t;
}

export const FONTS = [["sans", "Clean"], ["serif", "Elegant"], ["rounded", "Friendly"], ["classic", "Classic"], ["modern", "Modern"], ["condensed", "Tall and bold"]] as const;
export const CORNERS = [["soft", "Soft"], ["sharp", "Square"], ["round", "Round"]] as const;
export const HEADERS = [["left", "Name on the left"], ["center", "Name in the centre"], ["bar", "Coloured bar"], ["line", "Spaced capitals with a line"]] as const;

export const LAYOUTS = [["grid", "Grid"], ["showcase", "Large pictures"], ["menu", "List or menu"]] as const;
export const SECTIONS: Record<string, string> = { banner: "Banner picture", headline: "Headline", products: "Products", about: "About your business" };
export const EMAIL_STYLES = [["simple", "Simple"], ["bold", "Colour header"], ["receipt", "Receipt"]] as const;

/** The CSS variables a shop's pages are drawn with. */
export function shopVars(theme: string | null | undefined, colours: Colours = {}): Record<string, string> {
  const t = themeFor(theme, colours.accent, colours.bg, colours.ink);
  return { "--shop-bg": t.bg, "--shop-card": t.card, "--shop-ink": t.ink, "--shop-soft": t.soft, "--shop-accent": t.accent, "--shop-on-accent": t.onAccent };
}

export const storeVars = (s: { theme: string; accent_color: string | null; bg_color?: string | null; ink_color?: string | null }) =>
  shopVars(s.theme, { accent: s.accent_color, bg: s.bg_color, ink: s.ink_color });
