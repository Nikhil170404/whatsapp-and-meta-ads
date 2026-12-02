"use client";

import "@puckeditor/core/puck.css";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { Puck } from "@puckeditor/core";
import { toast } from "sonner";
import { ImageDrop } from "@/components/store-admin/ImageDrop";
import { parseSite, sampleText, type SiteData } from "@/lib/site/blocks";
import { siteConfig, type SiteMeta } from "./config";

const STEPS = [
  "Drag a block from the left onto the page",
  "Click any words on the page and type",
  "{business}, {city}, {phone} and {email} fill themselves from your settings",
  "Click a block to change pictures, buttons and colours on the right",
  "Drag a block up or down to move it",
  "Save draft keeps it private. Publish shows it to visitors",
];

export function Editor({ pageId, pageName, initial, meta, vars, viewUrl }: { pageId: string; pageName: string; initial: SiteData; meta: SiteMeta; vars: Record<string, string>; viewUrl: string }) {
  const data = useRef<SiteData>(initial);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [help, setHelp] = useState(false);
  const [code, setCode] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  const [start, setStart] = useState<SiteData>(initial);
  function applyCode() {
    let parsed;
    try { parsed = parseSite(JSON.parse(code ?? "")); } catch { return toast.error("That is not valid JSON. Check commas and quotes."); }
    if (!parsed.ok) return toast.error(parsed.error);
    data.current = parsed.data; setStart(parsed.data); setVersion(version + 1); setDirty(true); setCode(null);
  }

  const config = useMemo(() => {
    const base = siteConfig((label) => ({ type: "custom", label, render: ({ value, onChange }: any) => <ImageDrop label={label} name="picture" value={value || ""} onChange={onChange} /> }));
    // The shop's own colours, inside the editing canvas.
    return { ...base, root: { fields: {}, render: ({ children }: any) => <div data-storefront style={vars as React.CSSProperties} className="min-h-screen bg-[var(--shop-bg)] px-5 py-4 text-[var(--shop-ink)]"><div className="mx-auto max-w-6xl">{children}</div></div> } };
  }, [vars]);

  async function save(publish: boolean) {
    const left = publish ? sampleText(data.current) : [];
    if (left.length && !confirm(`This page still has sample text:\n\n${left.slice(0, 6).join("\n")}\n\nPublish anyway?`)) return;
    setBusy(true);
    const res = await fetch("/api/store/site", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ page: pageId, data: data.current, publish }) }).catch(() => null);
    const body = await res?.json().catch(() => null);
    setBusy(false);
    if (!res?.ok) return toast.error(body?.error ?? "Not saved. Check your connection and try again.");
    setDirty(false);
    toast.success(publish ? "Published. Visitors see it now" : "Draft saved. Visitors do not see it yet");
  }

  const btn = "min-h-9 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-800 disabled:opacity-50";
  return (
    <div className="fixed inset-0 z-[150] overflow-auto bg-white text-slate-900">
      <Puck key={version} config={config} data={start as any} metadata={meta} headerTitle={pageName} onChange={(d: any) => { data.current = d; setDirty(true); }}
        overrides={{
          headerActions: () => (
            <>
              <button type="button" className={btn} onClick={() => setCode(JSON.stringify({ content: data.current.content }, null, 2))}>Code</button>
              <button type="button" className={btn} aria-expanded={help} onClick={() => setHelp(!help)}>How to edit</button>
              <Link href="/wa/store" className={`${btn} inline-flex items-center`} onClick={(e) => { if (dirty && !confirm("Leave without saving?")) e.preventDefault(); }}>Close</Link>
              <a href={viewUrl} target="_blank" className={`${btn} inline-flex items-center`}>View live</a>
              <button type="button" className={btn} disabled={busy} onClick={() => save(false)}>Save draft</button>
              <button type="button" className="min-h-9 rounded-lg bg-[#25D366] px-4 text-sm font-bold text-slate-950 disabled:opacity-50" disabled={busy} onClick={() => save(true)}>Publish</button>
            </>
          ),
        }} />
      {code !== null && (
        <div role="dialog" aria-modal="true" aria-label="Page code" className="fixed inset-0 z-[170] flex items-center justify-center bg-black/50 p-4">
          <div className="flex h-full max-h-[720px] w-full max-w-3xl flex-col gap-3 rounded-2xl bg-white p-5">
            <h2 className="font-bold">This page as code, for developers</h2>
            <textarea autoFocus spellCheck={false} value={code} onChange={(e) => setCode(e.target.value)} className="min-h-0 flex-1 rounded-xl border border-slate-300 p-3 font-mono text-xs" />
            <div className="flex justify-end gap-2"><button type="button" className={btn} onClick={() => setCode(null)}>Cancel</button><button type="button" className={btn} onClick={applyCode}>Apply to page</button></div>
          </div>
        </div>
      )}
      {help && (
        <aside className="fixed right-4 top-16 z-[160] w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-200 bg-white p-5 shadow-xl">
          <h2 className="font-bold">How to edit</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm">{STEPS.map((s) => <li key={s}>{s}</li>)}</ol>
          <button type="button" className={`${btn} mt-4`} onClick={() => setHelp(false)}>Got it</button>
        </aside>
      )}
    </div>
  );
}
