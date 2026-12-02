import { NextResponse } from "next/server";
import { fail, withStore } from "@/lib/store/route";
import { firstProblem, pageSchema, slugify } from "@/lib/store/validate";

export const POST = (req: Request) =>
  withStore(async (store, db) => {
    const parsed = pageSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return fail(firstProblem(parsed.error));
    const { count } = await db.from("store_pages").select("id", { count: "exact", head: true }).eq("store_id", store.id);
    if ((count ?? 0) >= 30) return fail("A store can have up to 30 pages.", 403);
    const base = slugify(parsed.data.title, 60) || "page";
    for (let attempt = 0; attempt < 4; attempt++) {
      const slug = attempt ? `${base}-${Math.random().toString(36).slice(2, 6)}` : base;
      const { data, error } = await db.from("store_pages").insert({ ...parsed.data, position: count ?? 0, store_id: store.id, slug }).select("*").single();
      if (!error) return NextResponse.json({ page: data }, { status: 201 });
      if (error.code !== "23505") return fail(error.message, 500);
    }
    return fail("Change the title slightly.", 409);
  });
