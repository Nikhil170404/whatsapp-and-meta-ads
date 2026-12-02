import type { Metadata } from "next";
import Link from "next/link";
import { LandingFooter } from "@/components/landing/LandingFooter";

export const metadata: Metadata = { title: "Refunds and cancellation", alternates: { canonical: "https://www.replykaro.in/refunds" } };

export default function RefundsPage() {
  return (
    <div className="bg-lp-ground pt-16 text-lp-ink">
      <main className="mx-auto max-w-3xl space-y-6 px-5 py-12 text-lg leading-relaxed">
        <h1 className="text-4xl font-semibold tracking-tight">Refunds and cancellation</h1>
        <h2 className="text-2xl font-semibold">Your ReplyKaro plan</h2>
        <p>You can cancel a paid plan at any time from your billing settings. If you ask within seven days of paying, we refund that payment in full. Email <a className="underline" href="mailto:hello@replykaro.in">hello@replykaro.in</a> from the address on your account.</p>
        <p>Fees charged by Meta for WhatsApp messages, and fees for domains or payment processing, are paid to those companies and are not refunded by us.</p>
        <h2 className="text-2xl font-semibold">Orders from a store built on ReplyKaro</h2>
        <p>Each store is run by its own business, which receives your payment directly and decides its refunds. Contact the store using the details on its page. ReplyKaro does not hold that money and cannot refund it.</p>
        <p>See also our <Link className="underline" href="/terms">Terms</Link> and <Link className="underline" href="/privacy">Privacy Policy</Link>.</p>
      </main>
      <LandingFooter />
    </div>
  );
}
