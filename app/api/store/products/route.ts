import { NextResponse } from "next/server";
import { userPlan } from "@/lib/store/data";
import { storeLimits } from "@/lib/store/limits";
import { fail, withStore } from "@/lib/store/route";
import { firstProblem, productSchema, slugify } from "@/lib/store/validate";

export const POST = (req: Request) =>
  withStore(async (store, db, userId) => {
    const parsed = productSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return fail(firstProblem(parsed.error));
    const limit = storeLimits(await userPlan(userId)).products;
    const { count } = await db.from("store_products").select("id", { count: "exact", head: true }).eq("store_id", store.id);
    if ((count ?? 0) >= limit) return fail(`Your plan allows ${limit} products. Upgrade to add more.`, 403);
    const base = slugify(parsed.data.name, 60) || "item";
    for (let attempt = 0; attempt < 4; attempt++) {
      const slug = attempt ? `${base}-${Math.random().toString(36).slice(2, 6)}` : base;
      const { data, error } = await db.from("store_products").insert({ ...parsed.data, store_id: store.id, slug }).select("*").single();
      if (!error) return NextResponse.json({ product: data }, { status: 201 });
      if (error.code !== "23505") return fail(error.message, 500);
    }
    return fail("Could not create a page address for this product. Change the name slightly.", 409);
  });
