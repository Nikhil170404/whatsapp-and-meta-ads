import { NextResponse } from "next/server";
import { z } from "zod";
import { parseSite } from "@/lib/site/blocks";
import { getPlatformAdmin } from "@/lib/store/admin";
import { getOwnStore, storeDb } from "@/lib/store/data";
import { fail } from "@/lib/store/route";

const create = z.object({ name: z.string().trim().min(2).max(60), group: z.string().trim().min(2).max(40) });

/** Saves the admin's own store design, as drafted or published, for every owner to use. */
export async function POST(req: Request) {
  const admin = await getPlatformAdmin();
  if (!admin) return fail("Not allowed.", 403);
  const body = create.safeParse(await req.json().catch(() => null));
  if (!body.success) return fail("Give the template a name and a group.");
  const s = await getOwnStore(admin.id);
  const parsed = s ? parseSite(s.home_draft ?? s.home_blocks) : null;
  if (!s || !parsed?.ok) return fail("Build your own store's home page in the page builder first.");
  const { error } = await storeDb().from("platform_templates").insert({ name: body.data.name, group_name: body.data.group, theme: s.theme, accent_color: s.accent_color, header_style: s.header_style, layout: s.layout, category_nav: s.category_nav, font: s.font, corners: s.corners, data: parsed.data });
  return error ? fail("The template could not be saved.", 500) : NextResponse.json({ success: true }, { status: 201 });
}

export async function DELETE(req: Request) {
  if (!(await getPlatformAdmin())) return fail("Not allowed.", 403);
  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!z.string().uuid().safeParse(id).success) return fail("Unknown template.");
  const { error } = await storeDb().from("platform_templates").delete().eq("id", id);
  return error ? fail("Not removed.", 500) : NextResponse.json({ success: true });
}
