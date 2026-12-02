import { NextResponse } from "next/server";
import { fail, withStore } from "@/lib/store/route";
import { firstProblem, productSchema } from "@/lib/store/validate";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  const { id } = await params;
  return withStore(async (store, db) => {
    const parsed = productSchema.partial().safeParse(await req.json().catch(() => null));
    if (!parsed.success) return fail(firstProblem(parsed.error));
    const { data, error } = await db.from("store_products").update(parsed.data).eq("id", id).eq("store_id", store.id).select("*").maybeSingle();
    if (error) return fail(error.message, 500);
    return data ? NextResponse.json({ product: data }) : fail("Product not found.", 404);
  });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const { id } = await params;
  return withStore(async (store, db) => {
    const { error } = await db.from("store_products").delete().eq("id", id).eq("store_id", store.id);
    return error ? fail(error.message, 500) : NextResponse.json({ success: true });
  });
}
