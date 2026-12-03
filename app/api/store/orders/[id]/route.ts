import { NextResponse } from "next/server";
import { z } from "zod";
import { sendOrderEmails } from "@/lib/store/email";
import { markPaid } from "@/lib/store/orders";
import { fail, withStore } from "@/lib/store/route";

const body = z.object({ action: z.enum(["confirmed", "shipped", "delivered", "cancelled", "paid", "refunded"]) });

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return withStore(async (store, db) => {
    const parsed = body.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return fail("Unknown action.");
    const { action } = parsed.data;
    const { data: order } = await db.from("store_orders").select("*").eq("id", id).eq("store_id", store.id).maybeSingle();
    if (!order) return fail("Order not found.", 404);

    if (action === "cancelled") {
      const { data: changed, error } = await db.rpc("cancel_store_order", { p_order: id, p_store: store.id });
      if (error) return fail(error.message, 500);
      if (changed) await sendOrderEmails(store, { ...order, status: action }, "cancelled");
    } else if (action === "paid") {
      // Online payments are confirmed by the provider, never by a button.
      if (order.payment_method === "razorpay" || order.payment_method === "stripe") return fail("Online payments are marked paid automatically.");
      await markPaid(store, id, "marked-by-owner");
    } else if (action === "refunded") {
      if (order.payment_status !== "paid") return fail("Only a paid order can be marked refunded.");
      const { error } = await db.from("store_orders").update({ payment_status: "refunded" }).eq("id", id);
      if (error) return fail(error.message, 500);
    } else {
      if (order.status === "cancelled") return fail("This order is cancelled.");
      const { error } = await db.from("store_orders").update({ status: action }).eq("id", id);
      if (error) return fail(error.message, 500);
      if ((action === "shipped" || action === "delivered") && order.status !== action) await sendOrderEmails(store, { ...order, status: action }, action);
    }
    return NextResponse.json({ success: true });
  });
}
