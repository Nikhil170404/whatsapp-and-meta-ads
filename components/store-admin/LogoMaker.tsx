"use client";

import { useEffect, useRef, useState } from "react";
import { uploadImage } from "./ImageDrop";
import { ghost, input } from "./ui";

const SHAPES = ["rounded", "circle", "square"] as const;

/** Draws the shop's initials on a colour and saves it as the logo. */
export function LogoMaker({ name, color, onDone }: { name: string; color: string; onDone: (url: string) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [text, setText] = useState(name.split(/\s+/).slice(0, 2).map((w) => Array.from(w)[0] ?? "").join("").toUpperCase());
  const [fill, setFill] = useState(color);
  const [shape, setShape] = useState<(typeof SHAPES)[number]>("rounded");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, 512, 512);
    c.fillStyle = fill;
    c.beginPath();
    if (shape === "circle") c.arc(256, 256, 256, 0, Math.PI * 2);
    else c.roundRect(0, 0, 512, 512, shape === "rounded" ? 112 : 0);
    c.fill();
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(fill.slice(i, i + 2), 16));
    c.fillStyle = r * 0.299 + g * 0.587 + b * 0.114 > 150 ? "#111714" : "#ffffff";
    c.font = `600 ${text.length > 2 ? 170 : 230}px system-ui, sans-serif`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(text, 256, 272, 440);
  }, [text, fill, shape]);

  return (
    <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 p-4">
      <canvas ref={ref} width={512} height={512} className="h-20 w-20" role="img" aria-label="Logo preview" />
      <label className="text-sm font-semibold">Letters<input className={`${input} w-24`} maxLength={3} value={text} onChange={(e) => setText(e.target.value.toUpperCase())} /></label>
      <label className="text-sm font-semibold">Colour<input type="color" className="mt-1 block h-11 w-16" value={fill} onChange={(e) => setFill(e.target.value)} /></label>
      <label className="text-sm font-semibold">Shape<select className={input} value={shape} onChange={(e) => setShape(e.target.value as (typeof SHAPES)[number])}>{SHAPES.map((s) => <option key={s}>{s}</option>)}</select></label>
      <button type="button" disabled={busy || !text} className={ghost} onClick={() => { setBusy(true); ref.current?.toBlob(async (blob) => { const url = blob && (await uploadImage(blob, "logo.png")); setBusy(false); if (url) onDone(url); }); }}>{busy ? "Saving" : "Use this logo"}</button>
    </div>
  );
}
