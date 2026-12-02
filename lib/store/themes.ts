export interface Theme { id: string; name: string; bg: string; card: string; ink: string; soft: string; accent: string; onAccent: string }

export const THEMES: Theme[] = [
  { id: "clean", name: "Clean", bg: "#ffffff", card: "#f4f5f4", ink: "#111714", soft: "#55605a", accent: "#0f7a45", onAccent: "#ffffff" },
  { id: "midnight", name: "Midnight", bg: "#0e1116", card: "#181d25", ink: "#f4f6f8", soft: "#a9b2bd", accent: "#7cc4ff", onAccent: "#07121c" },
  { id: "saffron", name: "Saffron", bg: "#fffaf2", card: "#fdeed6", ink: "#2b1d0e", soft: "#6e5a41", accent: "#b4530a", onAccent: "#ffffff" },
  { id: "rose", name: "Rose", bg: "#fff8f9", card: "#fbe9ed", ink: "#2c1218", soft: "#75525a", accent: "#a8224a", onAccent: "#ffffff" },
  { id: "luxe", name: "Luxe", bg: "#12100d", card: "#1e1a14", ink: "#f6efe2", soft: "#bfb29b", accent: "#d9b56b", onAccent: "#1b1406" },
];

export const isThemeId = (id: unknown) => THEMES.some((t) => t.id === id);

/** Black or white, whichever is readable on the given #rrggbb colour. */
export function readableOn(hex: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? "#000000" : "#ffffff";
}

export function themeFor(id: string | null | undefined, accent?: string | null): Theme {
  const base = THEMES.find((t) => t.id === id) ?? THEMES[0];
  if (accent && /^#[0-9a-fA-F]{6}$/.test(accent)) return { ...base, accent, onAccent: readableOn(accent) };
  return base;
}

export const LAYOUTS = [["grid", "Grid"], ["showcase", "Large pictures"], ["menu", "List or menu"]] as const;
export const SECTIONS: Record<string, string> = { banner: "Banner picture", headline: "Headline", products: "Products", about: "About your business" };
export const EMAIL_STYLES = [["simple", "Simple"], ["bold", "Colour header"], ["receipt", "Receipt"]] as const;

/** One tap sets theme, layout, category position and section order together. */
export const TEMPLATES = [
  { id: "boutique", name: "Boutique", use: "Clothes and jewellery", theme: "rose", layout: "showcase", category_nav: "top", sections: ["banner", "headline", "products", "about"] },
  { id: "kitchen", name: "Kitchen", use: "Food, bakery, tiffin", theme: "saffron", layout: "menu", category_nav: "top", sections: ["headline", "products", "banner", "about"] },
  { id: "catalogue", name: "Catalogue", use: "Many products and categories", theme: "clean", layout: "grid", category_nav: "side", sections: ["headline", "products", "about"] },
  { id: "studio", name: "Studio", use: "Art, craft, personal brands", theme: "luxe", layout: "showcase", category_nav: "top", sections: ["headline", "about", "products"] },
  { id: "tech", name: "Night", use: "Gadgets and accessories", theme: "midnight", layout: "grid", category_nav: "side", sections: ["banner", "headline", "products", "about"] },
];

/** The CSS variables a shop's pages are drawn with. */
export function shopVars(theme: string | null | undefined, accent?: string | null): Record<string, string> {
  const t = themeFor(theme, accent);
  return { "--shop-bg": t.bg, "--shop-card": t.card, "--shop-ink": t.ink, "--shop-soft": t.soft, "--shop-accent": t.accent, "--shop-on-accent": t.onAccent };
}

export const FONTS = [["sans", "Clean"], ["serif", "Elegant"], ["rounded", "Friendly"]] as const;
export const CORNERS = [["soft", "Soft"], ["sharp", "Square"], ["round", "Round"]] as const;
