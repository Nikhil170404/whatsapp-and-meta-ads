import { NextResponse } from "next/server";
import { withUser } from "@/lib/flows/route-helpers";
import { applyTemplate } from "@/lib/site/ops";
import { findTemplate } from "@/lib/site/templates";
import { getOwnStore, userPlan } from "@/lib/store/data";
import { storeLimits } from "@/lib/store/limits";
import { fail, withStore } from "@/lib/store/route";
import { toOwnerStore } from "@/lib/store/types";
import { firstProblem, storeCreateSchema, storeSlug, storeUpdateSchema } from "@/lib/store/validate";

export const POST = (req: Request) =>
  withUser(async (db, userId) => {
    const parsed = storeCreateSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return fail(firstProblem(parsed.error));
    if (await getOwnStore(userId)) return fail("You already have a shop.", 409);
    const { template, ...fields } = parsed.data;
    if (template && !findTemplate(template)) return fail("Choose a kind of business from the list.");
    for (let attempt = 0; attempt < 4; attempt++) {
      const slug = storeSlug(parsed.data.name, attempt ? Math.random().toString(36).slice(2, 6) : "");
      const { data, error } = await db.from("stores").insert({ ...fields, user_id: userId, slug }).select("*").single();
      if (!error) {
        // A finished-looking website from the first minute: the template, minus its sample words.
        if (template) await applyTemplate(db, data, template, true);
        return NextResponse.json({ store: toOwnerStore(data) }, { status: 201 });
      }
      if (error.code !== "23505") return fail(error.message, 500);
    }
    return fail("That name is taken. Try a slightly different one.", 409);
  });

export const PATCH = (req: Request) =>
  withStore(async (store, db, userId) => {
    const parsed = storeUpdateSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return fail(firstProblem(parsed.error));
    if (parsed.data.custom_css && !storeLimits(await userPlan(userId)).customDomain) return fail("Custom styles are part of the paid plans.", 403);
    const { data, error } = await db.from("stores").update(parsed.data).eq("id", store.id).select("*").single();
    if (error) return fail(error.message, 500);
    return NextResponse.json({ store: toOwnerStore(data) });
  });
