import { NextResponse } from "next/server";
import { encryptSecret, isEncryptionConfigured } from "@/lib/crypto/secrets";
import { fail, withStore } from "@/lib/store/route";
import { toOwnerStore } from "@/lib/store/types";
import { firstProblem, paymentsSchema } from "@/lib/store/validate";

export const PUT = (req: Request) =>
  withStore(async (store, db) => {
    const parsed = paymentsSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return fail(firstProblem(parsed.error));
    const d = parsed.data;
    const patch: Record<string, unknown> = {};
    if (d.cod_enabled !== undefined) patch.cod_enabled = d.cod_enabled;
    if (d.payment_link !== undefined) patch.payment_link = d.payment_link;

    const addsSecret = !!(d.razorpay_key_secret || d.stripe_secret_key);
    if (addsSecret && !isEncryptionConfigured() && process.env.NODE_ENV === "production") {
      return fail("Payment keys cannot be saved until TOKEN_ENCRYPTION_KEY is set on the server.", 503);
    }
    if (d.razorpay_key_id || d.razorpay_key_secret) {
      if (!d.razorpay_key_id || !d.razorpay_key_secret) return fail("Enter both the Razorpay Key ID and Key Secret.");
      patch.razorpay_key_id = d.razorpay_key_id;
      patch.razorpay_key_secret = encryptSecret(d.razorpay_key_secret);
    }
    if (d.stripe_secret_key) patch.stripe_secret_key = encryptSecret(d.stripe_secret_key);
    if (d.remove === "razorpay") Object.assign(patch, { razorpay_key_id: null, razorpay_key_secret: null });
    if (d.remove === "stripe") patch.stripe_secret_key = null;
    if (!Object.keys(patch).length) return fail("Nothing to save.");

    const { data, error } = await db.from("stores").update(patch).eq("id", store.id).select("*").single();
    if (error) return fail(error.message, 500);
    return NextResponse.json({ store: toOwnerStore(data) });
  });
