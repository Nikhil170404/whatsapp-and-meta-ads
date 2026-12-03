import { NextResponse } from "next/server";
import { userPlan } from "@/lib/store/data";
import { storeLimits } from "@/lib/store/limits";
import { fail, withStore } from "@/lib/store/route";
import { firstProblem, productSchema, slugify } from "@/lib/store/validate";

/** Adds many products at once. Nothing is added unless every row is correct. */
export const POST = (req: Request) =>
  withStore(async (store, db, userId) => {
    const rows = (await req.json().catch(() => null))?.products;
    if (!Array.isArray(rows) || !rows.length || rows.length > 200) return fail("Add between 1 and 200 products at a time.");
    const ready = [];
    for (const [i, row] of rows.entries()) {
      const parsed = productSchema.safeParse(row);
      if (!parsed.success) return fail(`Row ${i + 1}: ${firstProblem(parsed.error)}`);
      ready.push({ ...parsed.data, store_id: store.id, slug: `${slugify(parsed.data.name, 50) || "item"}-${Math.random().toString(36).slice(2, 7)}` });
    }
    const limit = storeLimits(await userPlan(userId)).products;
    const { count } = await db.from("store_products").select("id", { count: "exact", head: true }).eq("store_id", store.id);
    if ((count ?? 0) + ready.length > limit) return fail(`Your plan allows ${limit} products. You have ${count ?? 0} and are adding ${ready.length}.`, 403);
    for (const row of ready) {
      const { error } = await db.from("store_products").insert(row);
      if (error) return fail(`Stopped at ${row.name}: ${error.message}`, 500);
    }
    return NextResponse.json({ added: ready.length }, { status: 201 });
  });
