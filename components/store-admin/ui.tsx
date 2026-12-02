"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export const input = "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-900";
export const primary = "min-h-11 rounded-xl bg-[#25D366] px-5 text-sm font-bold text-slate-950 hover:bg-[#1fb857] disabled:opacity-60";
export const ghost = "min-h-10 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-60";
export const card = "rounded-2xl border border-slate-200 bg-white p-5";

/** Sends a change, shows the server's plain-language problem, and refreshes the page data. */
export function useSave() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function save(url: string, method: string, body?: unknown, done = "Saved") {
    setBusy(true);
    try {
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { toast.error(data.error ?? "That did not work. Try again."); return null; }
      if (done) toast.success(done);
      router.refresh();
      return data;
    } catch {
      toast.error("No connection. Try again.");
      return null;
    } finally {
      setBusy(false);
    }
  }
  return { busy, save };
}

export const formValues = (form: HTMLFormElement) => Object.fromEntries(new FormData(form)) as Record<string, string>;

export function Field({ label, help, area, ...props }: { label: string; help?: string; area?: boolean } & React.InputHTMLAttributes<HTMLInputElement> & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <label className="block text-sm font-semibold text-slate-800">
      {label}
      {area ? <textarea rows={4} className={input} {...props} /> : <input className={input} {...props} />}
      {help && <span className="mt-1 block text-xs font-normal text-slate-500">{help}</span>}
    </label>
  );
}
