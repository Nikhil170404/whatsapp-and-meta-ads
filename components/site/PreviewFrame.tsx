"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { shopVars, themeFor } from "@/lib/store/themes";

/** A template preview whose colours can be changed on the spot. */
export function PreviewFrame({ name, colours, className, font, corners, children }: { name: string; colours: string[]; className: string; font: string; corners: string; children: React.ReactNode }) {
  const [colour, setColour] = useState(colours[0]);
  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get("colour");
    if (asked && colours.includes(asked)) setColour(asked);
  }, [colours]);
  return (
    <div data-storefront data-motion="gentle" data-font={font} data-corners={corners} style={shopVars(colour) as React.CSSProperties} className={cn(className, "min-h-screen overflow-x-clip bg-[var(--shop-bg)] text-[var(--shop-ink)]")}>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 bg-slate-900 px-4 py-2 text-sm text-white">
        <div role="group" aria-label="Colours" className="flex items-center gap-2">
          <span className="mr-1">{name}</span>
          {colours.map((c) => { const t = themeFor(c); return <button key={c} type="button" aria-label={`${t.name} colours`} aria-pressed={c === colour} onClick={() => setColour(c)} className={`h-8 w-8 rounded-full border-2 ${c === colour ? "border-white" : "border-white/25"}`} style={{ background: `linear-gradient(135deg, ${t.bg} 50%, ${t.accent} 50%)` }} />; })}
        </div>
        <div className="flex gap-4 font-semibold underline"><Link href="/templates" className="py-1">All templates</Link><Link href="/signin" className="py-1">Use it</Link></div>
      </div>
      {children}
    </div>
  );
}
