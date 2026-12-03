import { NextResponse } from "next/server";
import { getPublicStore, shopBase, storeDb } from "@/lib/store/data";
import { sendOrderEmails } from "@/lib/store/email";
import { createRazorpayOrder, createStripeSession } from "@/lib/store/payments";
import { shopperAllowed } from "@/lib/store/public-route";
import { fail } from "@/lib/store/route";
import { paymentMethods, type Order } from "@/lib/store/types";
import { firstProblem, orderSchema } from "@/lib/store/validate";

const PROBLEMS: Record<string, string> = {
  STORE_CLOSED: "This shop is not taking orders right now.",
  EMPTY_CART: "Your cart is empty.",
  BAD_CODE: "That discount code is not valid now.",
  CODE_MINIMUM: "Your order is below the smallest amount for this code.",
  CODE_NOT_FOR_THESE: "That code does not apply to these products.",
  CHOICE_NEEDED: "Choose a size or option for every item that has one.",
  BAD_QUANTITY: "You can order up to 99 of one item.",
  PRODUCT_UNAVAILABLE: "Something in your cart is no longer available. Remove it and try again.",
};

export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!(await shopperAllowed(req, "order"))) return fail("Too many attempts. Wait a minute and try again.", 429);
  const parsed = orderSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail(firstProblem(parsed.error));
  const store = await getPublicStore(slug);
  if (!store) return fail("Shop not found.", 404);
  const { items, customer, method } = parsed.data;
  if (!paymentMethods(store).includes(method)) return fail("That way of paying is not available.");

  const db = storeDb();
  const { data, error } = await db.rpc("place_store_order", { p_store: store.id, p_items: items, p_customer: customer, p_method: method });
  if (error) {
    const [code, detail] = String(error.message).split(":");
    if (code === "OUT_OF_STOCK") return fail(`Not enough stock of ${detail}.`, 409);
    if (PROBLEMS[code]) return fail(PROBLEMS[code], 409);
    console.error("[shop order]", error.message);
    return fail("The order could not be placed. Try again.", 500);
  }
  const order = (Array.isArray(data) ? data[0] : data) as Order;
  const orderPath = `${shopBase(slug)}/order/${order.public_token}`;

  try {
    if (method === "razorpay") {
      const ref = await createRazorpayOrder(store, order);
      await db.from("store_orders").update({ provider_ref: ref }).eq("id", order.id);
      await sendOrderEmails(store, order, "placed");
      return NextResponse.json({ orderPath, razorpay: { key: store.razorpay_key_id, order_id: ref, amount: order.total, currency: order.currency, token: order.public_token } });
    }
    if (method === "stripe") {
      const origin = new URL(req.url).origin;
      const done = `${origin}/api/shop/${slug}/stripe-return?token=${order.public_token}`;
      const session = await createStripeSession(store, order, done, `${origin}${orderPath}`);
      await db.from("store_orders").update({ provider_ref: session.id }).eq("id", order.id);
      await sendOrderEmails(store, order, "placed");
      return NextResponse.json({ orderPath, redirect: session.url });
    }
  } catch (e) {
    console.error("[shop payment]", e instanceof Error ? e.message : e);
    await db.rpc("cancel_store_order", { p_order: order.id, p_store: store.id });
    return fail("Online payment could not be started. Please choose another way to pay.", 502);
  }
  await sendOrderEmails(store, order, "placed");
  return NextResponse.json({ orderPath });
}
