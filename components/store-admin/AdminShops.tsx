"use client";

import { Field, card, formValues, ghost, primary, useSave } from "./ui";

export function SuspendButton({ id, suspended }: { id: string; suspended: boolean }) {
  const { busy, save } = useSave();
  return <button disabled={busy} className={ghost} onClick={() => confirm(suspended ? "Reopen this store?" : "Pause this store? Its pages go offline.") && save("/api/platform/shops", "PATCH", { id, suspended: !suspended })}>{suspended ? "Reopen" : "Pause"}</button>;
}

export function AdminTemplates({ templates }: { templates: { id: string; name: string; group_name: string }[] }) {
  const { busy, save } = useSave();
  return (
    <section className={`${card} space-y-4`}>
      <div><h2 className="text-lg font-bold">Your templates</h2><p className="text-sm text-slate-500">Design your own store in the page builder, then save it here for every business to use. Do not leave private details or customer pictures in it.</p></div>
      <form className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end" onSubmit={(e) => { e.preventDefault(); const f = e.currentTarget; save("/api/platform/templates", "POST", formValues(f), "Template saved").then((ok) => ok && f.reset()); }}>
        <Field label="Template name" name="name" required minLength={2} /><Field label="Group" name="group" required defaultValue="Featured" />
        <button disabled={busy} className={primary}>Save my design</button>
      </form>
      <ul className="divide-y divide-slate-100">{templates.map((t) => <li key={t.id} className="flex items-center justify-between gap-3 py-2 text-sm"><span><b>{t.name}</b> · {t.group_name}</span><button type="button" disabled={busy} className={ghost} onClick={() => confirm(`Remove ${t.name}?`) && save(`/api/platform/templates?id=${t.id}`, "DELETE", undefined, "Removed")}>Remove</button></li>)}</ul>
    </section>
  );
}
