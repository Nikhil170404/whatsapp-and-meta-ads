import { NextResponse } from "next/server";
import { z } from "zod";
import { getPlatformAdmin } from "@/lib/store/admin";
import { storeDb } from "@/lib/store/data";
import { fail } from "@/lib/store/route";

const body = z.object({ id: z.string().uuid(), suspended: z.boolean() });

export async function PATCH(req: Request) {
  if (!(await getPlatformAdmin())) return fail("Not allowed.", 403);
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail("Unknown request.");
  const { error } = await storeDb().from("stores").update({ is_suspended: parsed.data.suspended }).eq("id", parsed.data.id);
  return error ? fail(error.message, 500) : NextResponse.json({ success: true });
}
