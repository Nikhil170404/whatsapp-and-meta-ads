"use client";

import { useState } from "react";
import { orderEmail, sampleOrder } from "@/lib/store/email-template";
import { EMAIL_STYLES } from "@/lib/store/themes";
import type { OwnerStore, Store } from "@/lib/store/types";
import { card, input, primary, useSave } from "./ui";

export function Emails({ store, ready }: { store: OwnerStore; ready: boolean }) {
  const { busy, save } = useSave();
  const [style, setStyle] = useState(store.email_style);
  const [message, setMessage] = useState(store.email_message ?? "");
  const preview = { ...store, email_style: style, email_message: message } as unknown as Store;
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <form className={`${card} space-y-4 self-start`} onSubmit={(e) => { e.preventDefault(); save("/api/store", "PATCH", { email_style: style, email_message: message }); }}>
        {!ready && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Order emails are not switched on for this server yet.</p>}
        <p className="text-sm text-slate-500">Buyers get an email when they order, when they pay and when you ship.</p>
        <fieldset className="flex flex-wrap gap-2"><legend className="mb-1 text-sm font-semibold">Design</legend>
          {EMAIL_STYLES.map(([v, l]) => <label key={v} className={`flex min-h-11 cursor-pointer items-center rounded-xl border-2 px-4 text-sm font-semibold ${style === v ? "border-slate-900" : "border-slate-200"}`}><input type="radio" name="style" className="sr-only" checked={style === v} onChange={() => setStyle(v)} />{l}</label>)}
        </fieldset>
        <label className="block text-sm font-semibold">Your message at the bottom<textarea rows={4} maxLength={500} className={input} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Reply to this email if you have a question" /></label>
        <button disabled={busy} className={primary}>Save email design</button>
      </form>
      <iframe title="Email preview" sandbox="" srcDoc={orderEmail(preview, sampleOrder(preview), "We have received your order.")} className="h-[560px] w-full rounded-2xl border border-slate-200 bg-white" />
    </div>
  );
}
