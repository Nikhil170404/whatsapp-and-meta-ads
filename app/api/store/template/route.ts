import { NextResponse } from "next/server";
import { applyTemplate } from "@/lib/site/ops";
import { fail, withStore } from "@/lib/store/route";

export const POST = (req: Request) =>
  withStore(async (store, db) => {
    const r = await applyTemplate(db, store, String((await req.json().catch(() => null))?.id ?? ""));
    return r.ok ? NextResponse.json({ success: true }) : fail(r.error, r.status);
  });
