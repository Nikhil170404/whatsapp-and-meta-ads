import { NextResponse } from "next/server";
import { getPublicStore, shopBase, storeDb } from "@/lib/store/data";
import { reconcilePayments } from "@/lib/store/orders";
import { shopperAllowed } from "@/lib/store/public-route";
import { fail } from "@/lib/store/route";

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!(await shopperAllowed(req, "return"))) return fail("Too many attempts.", 429);
  const token = new URL(req.url).searchParams.get("token") ?? "";
  const store = /^[0-9a-f-]{36}$/i.test(token) ? await getPublicStore(slug) : null;
  if (!store) return fail("Order not found.", 404);
  const { data: order } = await storeDb().from("store_orders").select("*").eq("public_token", token).eq("store_id", store.id).maybeSingle();
  if (!order) return fail("Order not found.", 404);
  await reconcilePayments(store, [order]); // asks Stripe; the return link alone proves nothing
  return NextResponse.redirect(new URL(`${shopBase(slug)}/order/${token}`, req.url), 303);
}
