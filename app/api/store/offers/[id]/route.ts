import { NextResponse } from "next/server";
import { z } from "zod";
import { fail, withStore } from "@/lib/store/route";
import { firstProblem, offerSchema } from "@/lib/store/validate";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params }: Ctx) {
  const { id } = await params;
  return withStore(async (store, db) => {
    const body = await req.json().catch(() => null);
    const toggle = z.object({ is_active: z.boolean() }).strict().safeParse(body);
    const parsed = toggle.success ? toggle : offerSchema.safeParse(body);
    if (!parsed.success) return fail(firstProblem(parsed.error));
    const { error } = await db.from("store_offers").update(parsed.data).eq("id", id).eq("store_id", store.id);
    return error ? fail(error.code === "23505" ? "You already use that code." : error.message, 500) : NextResponse.json({ success: true });
  });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const { id } = await params;
  return withStore(async (store, db) => {
    const { error } = await db.from("store_offers").delete().eq("id", id).eq("store_id", store.id);
    return error ? fail(error.message, 500) : NextResponse.json({ success: true });
  });
}
