import { NextResponse } from "next/server";
import { savePage } from "@/lib/site/ops";
import { fail, withStore } from "@/lib/store/route";

export const PUT = (req: Request) =>
  withStore(async (store, db) => {
    const body = await req.json().catch(() => null);
    const r = await savePage(db, store, String(body?.page ?? ""), body?.data, body?.publish === true);
    return r.ok ? NextResponse.json({ success: true }) : fail(r.error, r.status);
  });
