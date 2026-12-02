"use client";

import { SITE_TEMPLATES } from "@/lib/site/templates";
import { Field, card, formValues, input, primary, useSave } from "./ui";

export function CreateStore() {
  const { busy, save } = useSave();
  return (
    <div className="mx-auto max-w-lg space-y-5">
      <div><h1 className="text-2xl font-extrabold text-slate-900">Open your online store</h1><p className="mt-1 text-sm text-slate-500">Tell us your business and your website is made for you. Change anything later.</p></div>
      <form className={`${card} space-y-4`} onSubmit={(e) => { e.preventDefault(); save("/api/store", "POST", formValues(e.currentTarget), "Your website is ready"); }}>
        <Field label="Business name" name="name" required minLength={2} maxLength={60} placeholder="Sunrise Sarees" />
        <label className="block text-sm font-semibold text-slate-800">Kind of business<select name="template" required defaultValue="" className={input}><option value="" disabled>Choose one</option>{[...new Set(SITE_TEMPLATES.map((t) => t.group))].map((g) => <optgroup key={g} label={g}>{SITE_TEMPLATES.filter((t) => t.group === g).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</optgroup>)}</select></label>
        <Field label="City" name="city" maxLength={80} placeholder="Jaipur" />
        <Field label="WhatsApp number for customers" name="whatsapp_number" type="tel" placeholder="98765 43210" help="10-digit Indian numbers get +91 added." />
        <label className="block text-sm font-semibold text-slate-800">Currency<select name="currency" className={input}><option value="INR">Indian rupee (₹)</option><option value="USD">US dollar ($)</option></select></label>
        <button disabled={busy} className={`${primary} w-full`}>{busy ? "Creating…" : "Create my website"}</button>
      </form>
    </div>
  );
}
