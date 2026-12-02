import { NextResponse } from "next/server";
import { z } from "zod";
import { decryptSecret } from "@/lib/crypto/secrets";
import { getPublicStore, storeDb } from "@/lib/store/data";
import { markPaid } from "@/lib/store/orders";
import { verifyRazorpaySignature } from "@/lib/store/payments";
import { shopperAllowed } from "@/lib/store/public-route";
import { fail } from "@/lib/store/route";

const body = z.object({ token: z.string().uuid(), razorpay_payment_id: z.string().max(80), razorpay_signature: z.string().max(200) });

export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!(await shopperAllowed(req, "verify"))) return fail("Too many attempts.", 429);
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail("Payment details are missing.");
  const store = await getPublicStore(slug);
  if (!store?.razorpay_key_secret) return fail("Shop not found.", 404);
  const { data: order } = await storeDb().from("store_orders").select("*").eq("public_token", parsed.data.token).eq("store_id", store.id).maybeSingle();
  if (!order?.provider_ref || order.payment_method !== "razorpay") return fail("Order not found.", 404);
  // The provider reference comes from our database, not from the browser.
  const ok = verifyRazorpaySignature(order.provider_ref, parsed.data.razorpay_payment_id, parsed.data.razorpay_signature, decryptSecret(store.razorpay_key_secret));
  if (!ok) return fail("The payment could not be verified.", 400);
  await markPaid(store, order.id, parsed.data.razorpay_payment_id);
  return NextResponse.json({ success: true });
}
