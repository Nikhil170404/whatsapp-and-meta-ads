import { NextResponse } from "next/server";
import { withUser } from "@/lib/flows/route-helpers";
import { getOwnStore } from "./data";
import type { Store } from "./types";

export const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

/** A signed-in request from someone who already has a shop. */
export const withStore = (handler: (store: Store, db: any, userId: string) => Promise<NextResponse>) =>
  withUser(async (db, userId) => {
    const store = await getOwnStore(userId);
    return store ? handler(store, db, userId) : fail("Create your shop first.", 404);
  });
