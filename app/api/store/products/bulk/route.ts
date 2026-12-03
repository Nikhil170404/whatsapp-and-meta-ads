import { NextResponse } from "next/server";
import { fail, withStore } from "@/lib/store/route";
import { bulkSchema, firstProblem } from "@/lib/store/validate";

/** One change to many products. Every statement is limited to the caller's own store. */
export const POST = (req: Request) =>
  withStore(async (store, db) => {
    const parsed = bulkSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return fail(firstProblem(parsed.error));
    const { ids, action, value } = parsed.data;
    const mine = () => db.from("store_products");
    let error: { message: string } | null = null;
    if (action === "delete") ({ error } = await mine().delete().eq("store_id", store.id).in("id", ids));
    else if (action === "show" || action === "hide") ({ error } = await mine().update({ is_active: action === "show" }).eq("store_id", store.id).in("id", ids));
    else if (action === "category") ({ error } = await mine().update({ category: value || null }).eq("store_id", store.id).in("id", ids));
    else {
      const percent = Number(value);
      if (!Number.isFinite(percent) || percent === 0 || percent < -90 || percent > 500) return fail("Enter a price change from -90 to 500 percent, such as 10 or -15.");
      const { data, error: read } = await mine().select("id, price").eq("store_id", store.id).in("id", ids);
      if (read) return fail(read.message, 500);
      for (const p of data ?? []) {
        // Whole rupees or dollars, never below one.
        const price = Math.max(100, Math.round((Number(p.price) * (100 + percent)) / 10000) * 100);
        ({ error } = await mine().update({ price }).eq("id", p.id).eq("store_id", store.id));
        if (error) break;
      }
    }
    return error ? fail(error.message, 500) : NextResponse.json({ success: true });
  });
