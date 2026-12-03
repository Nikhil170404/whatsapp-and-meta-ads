"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SITE_TEMPLATES, type SiteTemplate } from "@/lib/site/templates";
import { themeFor } from "@/lib/store/themes";
import { ghost, primary, useSave } from "./ui";

interface Featured { id: string; name: string; group_name: string }

export function TemplateGallery({ canUse, featured = [] }: { canUse: boolean; featured?: Featured[] }) {
  const [group, setGroup] = useState("All");
  const groups = ["All", ...new Set(SITE_TEMPLATES.map((t) => t.group))];
  const { busy, save } = useSave();
  const router = useRouter();
  async function use(id: string, name: string, colour?: string) {
    if (!confirm(`Use ${name}? Your store's colours and layout change now. The new home page stays a draft until you publish it.`)) return;
    if (await save("/api/store/template", "POST", { id, colour }, "Template ready")) router.push("/wa/store/editor/home");
  }
  return (
    <div className="space-y-5">
      <div role="group" aria-label="Kind of business" className="flex gap-2 overflow-x-auto pb-1">{groups.map((g) => <button type="button" key={g} aria-pressed={group === g} onClick={() => setGroup(g)} className={`${ghost} shrink-0 ${group === g ? "!bg-slate-900 !text-white" : ""}`}>{g}</button>)}</div>
      {featured.length > 0 && group === "All" && (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{featured.map((t) => <li key={t.id} className="flex items-center justify-between gap-3 rounded-2xl border-2 border-emerald-500 bg-white p-4"><div><p className="text-sm font-bold">{t.name}</p><p className="text-xs text-slate-500">{t.group_name}</p></div><button type="button" disabled={busy} className={primary} onClick={() => use(t.id, t.name)}>Use</button></li>)}</ul>
      )}
      <ul className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {SITE_TEMPLATES.filter((t) => group === "All" || t.group === group).map((t) => <Card key={t.id} t={t} canUse={canUse} busy={busy} use={use} />)}
      </ul>
    </div>
  );
}

function Card({ t, canUse, busy, use }: { t: SiteTemplate; canUse: boolean; busy: boolean; use: (id: string, name: string, colour?: string) => void }) {
  const [colour, setColour] = useState(t.theme);
  const preview = `/templates/${t.id}?colour=${colour}`;
  return (
    <li className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <Link href={preview} target="_blank" aria-label={`Preview ${t.name}`} className="block bg-slate-100">
        <img src={`/thumbs/${t.id}-${colour}.jpg`} alt={`${t.name} template on a phone`} loading="lazy" width={390} height={640} className="aspect-[39/64] w-full object-cover object-top" />
      </Link>
      <div className="space-y-3 p-3">
        <div className="space-y-2"><div><p className="text-sm font-bold text-slate-900">{t.name}</p><p className="text-xs text-slate-500">{t.group}</p></div>
          <div role="group" aria-label={`Colours for ${t.name}`} className="flex gap-2">{t.colours.map((c) => { const p = themeFor(c); return <button type="button" key={c} aria-label={p.name} aria-pressed={c === colour} onClick={() => setColour(c)} className={`h-7 w-7 rounded-full border-2 ${c === colour ? "border-slate-900" : "border-slate-200"}`} style={{ background: `linear-gradient(135deg, ${p.bg} 50%, ${p.accent} 50%)` }} />; })}</div>
        </div>
        <div className="flex gap-2">
          <Link href={preview} target="_blank" className={`${ghost} inline-flex flex-1 items-center justify-center`}>Preview</Link>
          {canUse ? <button type="button" disabled={busy} className={`${primary} flex-1`} onClick={() => use(t.id, t.name, colour)}>Use</button> : <Link href="/signin" className={`${primary} inline-flex flex-1 items-center justify-center`}>Use</Link>}
        </div>
      </div>
    </li>
  );
}
