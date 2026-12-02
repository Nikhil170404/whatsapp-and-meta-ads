import type { Metadata } from "next";
import { Pricing } from "@/components/landing/Pricing";
import { LandingFooter } from "@/components/landing/LandingFooter";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Online store and customer messaging plans: free to start, Growth ₹999 a month, Pro ₹1,999 a month. No commission on your sales.",
  alternates: { canonical: "https://www.replykaro.in/pricing" },
};

const QUESTIONS = [
  ["Do you take a cut of sales?", "No. Your payment company charges its own fee."],
  ["Where does the money go?", "Straight into your own Razorpay or Stripe account, or to you in cash or by your payment link."],
  ["Can I cancel?", "Yes, from your billing settings. Paid plans have a seven-day refund."],
  ["What else do I pay?", "A domain if you want your own, and Meta's WhatsApp message fees if you send messages."],
];

export default function PricingPage() {
  return (
    <div className="bg-lp-ground pt-16 text-lp-ink">
      <main className="mx-auto max-w-[1400px] px-5 py-12 sm:px-8 lg:px-14">
        <h1 className="text-[clamp(2.25rem,4.4vw,4rem)] font-semibold leading-[1.04] tracking-[-0.035em]">Simple monthly pricing</h1>
        <div className="mt-8"><Pricing /></div>
        <dl className="mt-16 grid gap-8 sm:grid-cols-2">{QUESTIONS.map(([q, a]) => <div key={q}><dt className="text-xl font-semibold">{q}</dt><dd className="mt-1 text-lg text-lp-soft">{a}</dd></div>)}</dl>
      </main>
      <LandingFooter />
    </div>
  );
}
