"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PAGE_STARTERS } from "@/lib/store/page-starters";
import type { StorePage } from "@/lib/store/types";
import { SortList } from "./SortList";
import { Field, card, formValues, ghost, primary, useSave } from "./ui";

export function Pages({ pages, shop }: { pages: StorePage[]; shop: string }) {
  const { busy, save } = useSave();
  const [order, setOrder] = useState(pages);
  const [editing, setEditing] = useState<Partial<StorePage> | null>(null);
  useEffect(() => setOrder(pages), [pages]);
  const starters = PAGE_STARTERS("{business}").filter((s) => !pages.some((p) => p.title === s.title));

  async function reorder(next: StorePage[]) {
    setOrder(next);
    for (const [position, p] of next.entries()) if (p.position !== position) await save(`/api/store/pages/${p.id}`, "PATCH", { position }, "");
  }
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const v = formValues(e.currentTarget);
    const body = { title: v.title, body: v.body, show_in_menu: v.show_in_menu === "on" };
    if (await save(editing?.id ? `/api/store/pages/${editing.id}` : "/api/store/pages", editing?.id ? "PATCH" : "POST", body)) setEditing(null);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <button type="button" className={primary} onClick={() => setEditing({ title: "", body: "", show_in_menu: true })}>New page</button>
        {starters.map((s) => <button type="button" key={s.title} className={ghost} onClick={() => setEditing({ ...s, show_in_menu: true })}>Draft: {s.title}</button>)}
      </div>
      {editing && (
        <form key={editing.id ?? editing.title} onSubmit={submit} className={`${card} space-y-4`}>
          <Field label="Title" name="title" required defaultValue={editing.title} />
          <Field area rows={12} label="Text" name="body" defaultValue={editing.body} help="Replace everything in [brackets]. These drafts are not legal advice: read them and make them true for your business." />
          <label className="flex items-center gap-3 text-sm font-semibold"><input type="checkbox" name="show_in_menu" defaultChecked={editing.show_in_menu} /> Show in the store menu</label>
          <div className="flex flex-wrap gap-2">
            <button disabled={busy} className={primary}>Save page</button>
            <button type="button" className={ghost} onClick={() => setEditing(null)}>Cancel</button>
            {editing.id && <button type="button" className={`${ghost} text-rose-600`} onClick={async () => { if (confirm("Delete this page?") && (await save(`/api/store/pages/${editing.id}`, "DELETE", undefined, "Deleted"))) setEditing(null); }}>Delete</button>}
          </div>
        </form>
      )}
      {order.length === 0 ? <p className={`${card} text-sm text-slate-500`}>No pages yet. Start with a privacy policy and a refunds page.</p> : (
        <SortList items={order} id={(p) => p.id} onChange={reorder} render={(p) => <span className="flex items-center justify-between gap-3"><span className="truncate text-sm font-semibold">{p.title}{p.show_in_menu ? "" : " · hidden from menu"}{p.body.includes("[") ? " · has blanks to fill" : ""}</span><span className="flex shrink-0 gap-2"><Link href={`/wa/store/editor/${p.id}`} className={`${ghost} inline-flex items-center`}>Design</Link><button type="button" className={ghost} onClick={() => setEditing(p)}>Edit</button></span></span>} />
      )}
    </div>
  );
}
