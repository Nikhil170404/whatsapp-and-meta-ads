/** Page operations shared by the editor and by assistants connected with an API key. */
import { getOwnStore } from "@/lib/store/data";
import type { Store, StorePage } from "@/lib/store/types";
import { parseSite, readyVersion, type SiteData } from "./blocks";
import { isThemeId } from "@/lib/store/themes";
import { findTemplate } from "./templates";

export type Result<T = unknown> = { ok: true; data: T } | { ok: false; error: string; status: number };
const bad = (error: string, status = 400): Result<never> => ({ ok: false, error, status });

export async function readPage(db: any, store: Store, page: string): Promise<Result<{ name: string; slug: string | null; draft: SiteData | null; published: SiteData | null; text: string | null }>> {
  if (page === "home") return { ok: true, data: { name: "Home page", slug: null, draft: store.home_draft, published: store.home_blocks, text: null } };
  if (!/^[0-9a-f-]{36}$/i.test(page)) return bad("Page not found.", 404);
  const { data } = await db.from("store_pages").select("*").eq("id", page).eq("store_id", store.id).maybeSingle();
  const p = data as StorePage | null;
  return p ? { ok: true, data: { name: p.title, slug: p.slug, draft: p.draft_blocks, published: p.blocks, text: p.body } } : bad("Page not found.", 404);
}

async function write(db: any, store: Store, page: string, patch: { draft?: SiteData | null; published?: SiteData | null }): Promise<Result<true>> {
  const row: Record<string, unknown> = {};
  const home = page === "home";
  if (patch.draft !== undefined) row[home ? "home_draft" : "draft_blocks"] = patch.draft;
  if (patch.published !== undefined) row[home ? "home_blocks" : "blocks"] = patch.published;
  const q = home ? db.from("stores").update(row).eq("id", store.id) : db.from("store_pages").update(row).eq("id", page).eq("store_id", store.id);
  const { error } = await q;
  return error ? bad("The page could not be saved.", 500) : { ok: true, data: true };
}

export async function savePage(db: any, store: Store, page: string, input: unknown, publish: boolean): Promise<Result<true>> {
  const found = await readPage(db, store, page);
  if (!found.ok) return found;
  const parsed = parseSite(input);
  if (!parsed.ok) return bad(parsed.error);
  return write(db, store, page, publish ? { draft: parsed.data, published: parsed.data } : { draft: parsed.data });
}

export async function publishDraft(db: any, store: Store, page: string): Promise<Result<true>> {
  const found = await readPage(db, store, page);
  if (!found.ok) return found;
  const parsed = found.data.draft ? parseSite(found.data.draft) : null;
  if (!parsed?.ok) return bad("There is no draft to publish.");
  return write(db, store, page, { published: parsed.data });
}

/** Sets the template's colours and layout, and puts its blocks in the home page draft. */
export async function applyTemplate(db: any, store: Pick<Store, "id">, id: string, publishReady = false, colour?: string): Promise<Result<true>> {
  const t = findTemplate(id) ?? (await findPlatformTemplate(db, id));
  if (!t) return bad("Template not found.", 404);
  const { error } = await db.from("stores").update({ theme: colour && isThemeId(colour) ? colour : t.theme, accent_color: null, bg_color: null, ink_color: null, header_style: t.header, font: t.font, corners: t.corners, layout: t.layout, category_nav: t.category_nav, home_draft: t.data, ...(publishReady ? { home_blocks: readyVersion(t.data) } : {}) }).eq("id", store.id);
  return error ? bad("The template could not be applied.", 500) : { ok: true, data: true };
}

export const ownStore = getOwnStore;

const isId = (v: string) => /^[0-9a-f-]{36}$/i.test(v);

/** A template the platform owner saved from a finished store. */
export async function findPlatformTemplate(db: any, id: string) {
  if (!isId(id)) return null;
  const { data: r } = await db.from("platform_templates").select("*").eq("id", id).maybeSingle();
  const parsed = r ? parseSite(r.data) : null;
  return r && parsed?.ok ? { id: r.id as string, name: r.name as string, group: r.group_name as string, theme: r.theme as string, header: (r.header_style ?? "left") as string, layout: r.layout as string, category_nav: r.category_nav as string, font: r.font as string, corners: r.corners as string, sample: [], data: parsed.data } : null;
}

export async function listPlatformTemplates(db: any): Promise<{ id: string; name: string; group_name: string }[]> {
  const { data } = await db.from("platform_templates").select("id, name, group_name").order("created_at", { ascending: false }).limit(100);
  return data ?? [];
}
