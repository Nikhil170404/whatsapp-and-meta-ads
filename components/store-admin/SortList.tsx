"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, GripVertical } from "lucide-react";

export function move<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length || from === to) return list;
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

/** Reorder by dragging, or with the arrow buttons on phones and keyboards. */
export function SortList<T>({ items, id, onChange, render }: { items: T[]; id: (t: T) => string; onChange: (next: T[]) => void; render: (t: T) => React.ReactNode }) {
  const [drag, setDrag] = useState<number | null>(null);
  const arrow = "flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 disabled:opacity-30";
  return (
    <ul className="space-y-2">
      {items.map((item, i) => (
        <li key={id(item)} draggable onDragStart={() => setDrag(i)} onDragOver={(e) => e.preventDefault()} onDrop={() => { if (drag !== null) onChange(move(items, drag, i)); setDrag(null); }} onDragEnd={() => setDrag(null)}
          className={`flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-2 ${drag === i ? "opacity-50" : ""}`}>
          <GripVertical className="h-4 w-4 shrink-0 cursor-grab text-slate-400" aria-hidden />
          <div className="min-w-0 flex-1">{render(item)}</div>
          <button type="button" className={arrow} disabled={i === 0} aria-label="Move up" onClick={() => onChange(move(items, i, i - 1))}><ArrowUp className="h-4 w-4" /></button>
          <button type="button" className={arrow} disabled={i === items.length - 1} aria-label="Move down" onClick={() => onChange(move(items, i, i + 1))}><ArrowDown className="h-4 w-4" /></button>
        </li>
      ))}
    </ul>
  );
}
