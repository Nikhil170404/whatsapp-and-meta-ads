"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SITE_TEMPLATES, templatePicture } from "@/lib/site/templates";
import { themeFor } from "@/lib/store/themes";
import { ghost, primary, useSave } from "./ui";

export function TemplateGallery({ canUse, featured = [] }: { canUse: boolean; featured?: { id: string; name: string; group_name: string }[] }) {
  const [group, setGroup] = useState("All");
  const { busy, save } = useSave();
  const router = useRouter();
  const groups = ["All", ...new Set(SITE_TEMPLATES.map((t) => t.group))];
  return (
    <div className="space-y-5">
      <div role="group" aria-label="Kind of business" className="flex gap-2 overflow-x-auto pb-1">{groups.map((g) => <button type="button" key={g} aria-pressed={group === g} onClick={() => setGroup(g)} className={`${ghost} shrink-0 ${group === g ? "!bg-slate-900 !text-white" : ""}`}>{g}</button>)}</div>
      {featured.length > 0 && group === "All" && (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{featured.map((t) => <li key={t.id} className="flex items-center justify-between gap-3 rounded-2xl border-2 border-emerald-500 bg-white p-4"><div><p className="text-sm font-bold">{t.name}</p><p className="text-xs text-slate-500">{t.group_name}</p></div><button type="button" disabled={busy} className={primary} onClick={async () => { if (confirm(`Use ${t.name}?`) && (await save("/api/store/template", "POST", { id: t.id }, "Template ready"))) router.push("/wa/store/editor/home"); }}>Use</button></li>)}</ul>
      )}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SITE_TEMPLATES.filter((t) => group === "All" || t.group === group).map((t) => {
          const c = themeFor(t.theme, t.accent);
          const hero = t.data.content.find((b) => b.type === "Hero")!.props;
          return (
            <li key={t.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div aria-hidden className="h-52 space-y-2 p-3" style={{ background: c.bg, color: c.ink }}>
                <img src={templatePicture(t.id)} alt="" loading="lazy" className="h-20 w-full rounded-lg object-cover" />
                <p className={`line-clamp-1 text-base font-semibold leading-tight ${t.font === "serif" ? "font-serif" : ""}`}>{hero.title}</p>
                <span className="inline-block rounded px-3 py-1 text-xs font-semibold" style={{ background: c.accent, color: c.onAccent }}>{hero.buttonLabel || "Order"}</span>
                <div className={`grid gap-2 ${t.layout === "menu" ? "grid-cols-1" : t.layout === "showcase" ? "grid-cols-2" : "grid-cols-4"}`}>{(t.sample.length ? t.sample : [1, 2, 3, 4]).slice(0, t.layout === "menu" ? 2 : t.layout === "showcase" ? 2 : 4).map((s, i) => <div key={i} className={`overflow-hidden rounded p-1.5 text-[11px] ${t.layout === "menu" ? "h-7" : "h-16"}`} style={{ background: c.card }}>{typeof s === "number" ? "" : s.name}</div>)}</div>
              </div>
              <div className="flex items-center justify-between gap-2 p-3">
                <div><p className="text-sm font-bold">{t.name}</p><p className="text-xs text-slate-500">{t.group}</p></div>
                <div className="flex gap-2">
                  <Link href={`/templates/${t.id}`} target="_blank" className={`${ghost} inline-flex items-center`}>Preview</Link>
                  {canUse ? <button type="button" disabled={busy} className={primary} onClick={async () => { if (confirm(`Use ${t.name}? Your store's colours and layout change now. The new home page stays a draft until you publish it.`) && (await save("/api/store/template", "POST", { id: t.id }, "Template ready"))) router.push("/wa/store/editor/home"); }}>Use</button> : <Link href="/signin" className={`${primary} inline-flex items-center`}>Use</Link>}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
