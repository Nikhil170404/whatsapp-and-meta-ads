import { NextResponse } from "next/server";
import { fail, withStore } from "@/lib/store/route";
import { firstProblem, pageSchema } from "@/lib/store/validate";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  const { id } = await params;
  return withStore(async (store, db) => {
    const parsed = pageSchema.partial().safeParse(await req.json().catch(() => null));
    if (!parsed.success) return fail(firstProblem(parsed.error));
    const { error } = await db.from("store_pages").update(parsed.data).eq("id", id).eq("store_id", store.id);
    return error ? fail(error.message, 500) : NextResponse.json({ success: true });
  });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const { id } = await params;
  return withStore(async (store, db) => {
    const { error } = await db.from("store_pages").delete().eq("id", id).eq("store_id", store.id);
    return error ? fail(error.message, 500) : NextResponse.json({ success: true });
  });
}
