import type { SiteData } from "./blocks";

export interface SiteValues { business: string; city: string; phone: string; email: string }

export const siteValues = (s: { name: string; city: string | null; whatsapp_number: string | null; contact_email: string | null }): SiteValues =>
  ({ business: s.name, city: s.city ?? "", phone: s.whatsapp_number ? `+${s.whatsapp_number}` : "", email: s.contact_email ?? "" });

export const fillText = (text: string, values: SiteValues) => text.replace(/\{(business|city|phone|email)\}/g, (_, k: keyof SiteValues) => values[k]);

/** Replaces {business}, {city}, {phone} and {email}, so a change in settings updates every page. */
export function fillSite(data: SiteData, values: SiteValues): SiteData {
  const walk = (v: any): any =>
    typeof v === "string" ? fillText(v, values)
    : Array.isArray(v) ? v.map(walk)
    : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === "id" ? x : walk(x)]))
    : v;
  return { ...data, content: data.content.map((b) => ({ type: b.type, props: walk(b.props) })) };
}
