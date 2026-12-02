"use client";

import { useState } from "react";
import type { OwnerStore } from "@/lib/store/types";
import { Field, card, formValues, ghost, primary, useSave } from "./ui";

export function Settings({ store, canDomain, domainsReady }: { store: OwnerStore; canDomain: boolean; domainsReady: boolean }) {
  const { busy, save } = useSave();
  const [records, setRecords] = useState<{ type: string; name: string; value: string }[] | null>(null);
  const put = (body: Record<string, unknown>) => save("/api/store/payments", "PUT", body);
  const submit = (e: React.FormEvent<HTMLFormElement>, extra: (v: Record<string, string>) => Record<string, unknown>) => { e.preventDefault(); const form = e.currentTarget; put(extra(formValues(form))).then((ok) => ok && form.querySelectorAll<HTMLInputElement>("input[type=password]").forEach((i) => (i.value = ""))); };

  async function check() {
    const data = await save("/api/store/domain", "GET", undefined, "");
    if (data) setRecords(data.verified ? [] : data.records);
  }

  return (
    <div className="space-y-5">
      <p className="text-sm text-slate-500">Money from sales goes straight into your own account. ReplyKaro never holds it.</p>
      <form className={`${card} space-y-4`} onSubmit={(e) => submit(e, (v) => ({ payment_link: v.payment_link, cod_enabled: v.cod_enabled === "on" }))}>
        <h2 className="text-lg font-bold">Cash and payment link</h2>
        <label className="flex items-center gap-3 text-sm font-semibold"><input type="checkbox" name="cod_enabled" defaultChecked={store.cod_enabled} /> Cash on delivery</label>
        <Field label="Your payment link" name="payment_link" type="url" defaultValue={store.payment_link ?? ""} help="A Razorpay.me, UPI or bank payment page. You check the money arrived, then press Mark paid." />
        <button disabled={busy} className={primary}>Save</button>
      </form>
      <form className={`${card} space-y-4`} onSubmit={(e) => submit(e, (v) => ({ razorpay_key_id: v.razorpay_key_id, razorpay_key_secret: v.razorpay_key_secret }))}>
        <h2 className="text-lg font-bold">Razorpay {store.has_razorpay && <span className="text-sm text-emerald-700">· connected</span>}</h2>
        <Field label="Key ID" name="razorpay_key_id" defaultValue={store.razorpay_key_id ?? ""} placeholder="rzp_live_…" autoComplete="off" />
        <Field label="Key Secret" name="razorpay_key_secret" type="password" autoComplete="new-password" help="Stored encrypted and never shown again." />
        <div className="flex gap-2"><button disabled={busy} className={primary}>Connect Razorpay</button>{store.has_razorpay && <button type="button" className={ghost} onClick={() => put({ remove: "razorpay" })}>Disconnect</button>}</div>
      </form>
      <form className={`${card} space-y-4`} onSubmit={(e) => submit(e, (v) => ({ stripe_secret_key: v.stripe_secret_key }))}>
        <h2 className="text-lg font-bold">Stripe {store.has_stripe && <span className="text-sm text-emerald-700">· connected</span>}</h2>
        <Field label="Secret key" name="stripe_secret_key" type="password" autoComplete="new-password" placeholder="sk_live_… or rk_live_…" help="New Indian businesses need an invite from Stripe." />
        <div className="flex gap-2"><button disabled={busy} className={primary}>Connect Stripe</button>{store.has_stripe && <button type="button" className={ghost} onClick={() => put({ remove: "stripe" })}>Disconnect</button>}</div>
      </form>
      <section className={`${card} space-y-4`}>
        <h2 className="text-lg font-bold">Your own domain</h2>
        {!canDomain ? <p className="text-sm text-slate-500">Available on the Growth and Pro plans.</p> : !domainsReady ? <p className="text-sm text-slate-500">Own domains are not switched on for this server yet.</p> : store.custom_domain ? (
          <>
            <p className="text-sm font-semibold">{store.custom_domain} · {store.domain_verified ? "connected" : "waiting for DNS"}</p>
            <div className="flex gap-2"><button disabled={busy} className={primary} onClick={check}>Check connection</button><button disabled={busy} className={ghost} onClick={() => confirm("Remove this domain?") && save("/api/store/domain", "DELETE")}>Remove</button></div>
            {records && (records.length === 0 ? <p className="text-sm text-emerald-700">Your domain is live.</p> : (
              <div className="overflow-x-auto"><p className="text-sm">Add these where you bought the domain, then check again:</p>
                <table className="mt-2 text-left text-sm"><tbody>{records.map((r, i) => <tr key={i}><td className="pr-4 font-bold">{r.type}</td><td className="pr-4">{r.name}</td><td className="break-all">{r.value}</td></tr>)}</tbody></table></div>
            ))}
          </>
        ) : (
          <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); save("/api/store/domain", "POST", formValues(e.currentTarget), "Domain added"); }}>
            <Field label="Domain you own" name="domain" required placeholder="myshop.com" />
            <button disabled={busy} className={primary}>Add domain</button>
          </form>
        )}
      </section>
    </div>
  );
}
