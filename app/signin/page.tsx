"use client";

import React, { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { LogoMark } from "@/components/Logo";

const POINTS = [
  ["Your store", "Products, cart and checkout on one link"],
  ["Your money", "Payments go to your own account"],
  ["Your customers", "Orders and WhatsApp replies in one place"],
];
const field = "mt-1 min-h-12 w-full border border-slate-300 bg-white px-4 text-lg text-lp-ink";
const button = "min-h-12 w-full bg-lp-accent px-6 text-base font-semibold text-lp-ink hover:bg-lp-accent-hover disabled:opacity-60";

function SignInContent() {
  const params = useSearchParams();
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(params.get("error") ?? "");

  async function post(url: string, body: object) {
    setBusy(true); setError("");
    try {
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) setError(data.error ?? "That did not work. Try again.");
      return res.ok;
    } catch {
      setError("No connection. Try again.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (step === "email") { if (await post("/api/auth/email/request", { email })) setStep("code"); return; }
    if (await post("/api/auth/email/verify", { email, code })) {
      const to = params.get("redirect");
      window.location.href = to && /^\/wa(\/|$)/.test(to) ? to : "/wa/store";
    }
  }

  return (
    <main className="grid min-h-screen bg-lp-ground text-lp-ink lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <section className="flex flex-col justify-between gap-8 bg-lp-field px-5 py-6 sm:px-10 lg:px-14 lg:py-12">
        <Link href="/" className="flex w-fit items-center gap-2.5" aria-label="ReplyKaro home"><LogoMark /><span className="text-lg font-semibold tracking-tight">ReplyKaro</span></Link>
        <div>
          <h1 className="max-w-[14ch] text-[clamp(2rem,4.4vw,3.75rem)] font-semibold leading-[1.04] tracking-[-0.035em]">Open your shop today</h1>
          <ul className="mt-8 hidden max-w-md space-y-5 lg:block">{POINTS.map(([t, d]) => <li key={t}><p className="text-lg font-semibold">{t}</p><p className="text-base text-lp-soft">{d}</p></li>)}</ul>
        </div>
        <p className="hidden text-base text-lp-soft lg:block">No commission on your sales</p>
      </section>
      <section className="flex items-start px-5 py-10 sm:px-10 lg:items-center lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <h2 className="text-3xl font-semibold tracking-tight">{step === "email" ? "Sign in or sign up" : "Check your email"}</h2>
          <p className="mt-2 text-lg text-lp-soft">{step === "email" ? "We email you a 6-digit code. No password to remember." : `Enter the code sent to ${email}`}</p>
          {error && <p role="alert" className="mt-5 bg-rose-50 p-4 text-rose-900">{error}</p>}
          <form onSubmit={submit} className="mt-6 space-y-4">
            {step === "email" ? (
              <label className="block text-base font-semibold">Email<input key="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={field} /></label>
            ) : (
              <label className="block text-base font-semibold">Code<input key="code" required autoFocus inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} className={`${field} tracking-[0.4em] tabular-nums`} /></label>
            )}
            <button disabled={busy} className={button}>{busy ? "One moment" : step === "email" ? "Email me a code" : "Sign in"}</button>
          </form>
          {step === "code" && <button type="button" className="mt-3 py-2 text-base font-semibold underline underline-offset-4" onClick={() => { setStep("email"); setCode(""); setError(""); }}>Use a different email</button>}
          <div className="mt-8 border-t border-slate-300 pt-6">
            <p className="text-base text-lp-soft">Already use WhatsApp tools here with Facebook?</p>
            <a href="/api/auth/facebook/login" className="mt-3 flex min-h-12 items-center justify-center bg-[#1877F2] px-6 text-base font-semibold text-white hover:bg-[#166fe5]">Continue with Facebook</a>
          </div>
          <p className="mt-6 text-sm leading-relaxed text-lp-soft">By continuing you agree to our <Link href="/terms" className="font-semibold text-lp-ink underline">Terms</Link> and <Link href="/privacy" className="font-semibold text-lp-ink underline">Privacy Policy</Link></p>
        </div>
      </section>
    </main>
  );
}

export default function SignInPage() {
  return <Suspense fallback={null}><SignInContent /></Suspense>;
}
