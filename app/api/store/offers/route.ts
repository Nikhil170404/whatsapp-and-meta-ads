import { NextResponse } from "next/server";
import { fail, withStore } from "@/lib/store/route";
import { firstProblem, offerSchema } from "@/lib/store/validate";

export const POST = (req: Request) =>
  withStore(async (store, db) => {
    const parsed = offerSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return fail(firstProblem(parsed.error));
    const { count } = await db.from("store_offers").select("id", { count: "exact", head: true }).eq("store_id", store.id);
    if ((count ?? 0) >= 100) return fail("Delete an old offer first. A store can keep 100.", 403);
    const { data, error } = await db.from("store_offers").insert({ ...parsed.data, store_id: store.id }).select("*").single();
    if (error) return fail(error.code === "23505" ? "You already use that code." : error.message, error.code === "23505" ? 409 : 500);
    return NextResponse.json({ offer: data }, { status: 201 });
  });
