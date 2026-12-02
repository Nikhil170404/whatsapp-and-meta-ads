"use client";

import { useEffect, useState } from "react";
import { Check, Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = [
  { title: "Name your business", text: "Choose what kind of business you run. Your website is made with your name in it." },
  { title: "Add your products", text: "Name, price and a photo. Sizes or choices if you need them." },
  { title: "Make it yours", text: "Click any words and type. Drag blocks. Pick colours and lettering." },
  { title: "Share and sell", text: "Send your link. Orders arrive in your dashboard." },
];

/** The four steps, drawn as the screen a new owner sees. Plays by itself and can be paused. */
export function EasySteps() {
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(true);
  useEffect(() => { if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false); }, []);
  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => setAt((at + 1) % STEPS.length), 3800);
    return () => clearTimeout(t);
  }, [at, playing]);

  const line = "border border-slate-300 bg-white px-3 py-2.5 text-sm";
  const screens = [
    <div key="a" className="space-y-3"><p className="text-sm font-semibold">Business name</p><p className={line}><span className="ez-type">Mira Cake House</span></p><p className="text-sm font-semibold">Kind of business</p><p className={line}>Bakery and cakes</p><p className="bg-lp-accent py-3 text-center text-sm font-semibold">Create my website</p></div>,
    <ul key="b" className="space-y-2">{[["Chocolate cake", "₹650"], ["Butter cookies", "₹220"], ["Sourdough loaf", "₹260"]].map(([n, p], i) => <li key={n} className="ez-in flex justify-between border border-slate-200 bg-white p-3 text-sm" style={{ animationDelay: `${i * 0.35}s` }}><span className="font-medium">{n}</span><span className="tabular-nums">{p}</span></li>)}</ul>,
    <div key="c" className="space-y-3"><img src="/photos/bakery.jpg" alt="" className="aspect-[16/9] w-full object-cover" /><p className="border-2 border-dashed border-lp-ink/40 p-2 text-lg font-semibold"><span className="ez-type">Cakes for your birthday</span></p><div className="flex gap-2">{["#8c3f5d", "#0f7a45", "#1f4fd1", "#b4530a"].map((c, i) => <span key={c} className={cn("h-8 w-8 rounded-full", i === 0 && "ring-2 ring-lp-ink ring-offset-2")} style={{ background: c }} />)}</div></div>,
    <div key="d" className="space-y-3">{["New order #1001 · ₹870", "New order #1002 · ₹220", "Order #1001 paid"].map((t, i) => <p key={t} className="ez-in flex items-center gap-3 border border-slate-200 bg-white p-3 text-sm font-medium" style={{ animationDelay: `${i * 0.5}s` }}><span className="flex h-6 w-6 items-center justify-center rounded-full bg-lp-accent"><Check className="h-4 w-4" aria-hidden /></span>{t}</p>)}</div>,
  ];

  return (
    <div className="grid items-center gap-10 lg:grid-cols-2">
      <ol className="space-y-2">
        {STEPS.map((s, i) => (
          <li key={s.title}>
            <button type="button" aria-current={at === i ? "step" : undefined} onClick={() => { setAt(i); setPlaying(false); }} className={cn("relative w-full overflow-hidden p-4 text-left transition-colors sm:p-5", at === i ? "bg-lp-field" : "hover:bg-lp-field/50")}>
              <span className="text-xl font-semibold">{i + 1}. {s.title}</span>
              <span className="mt-1 block text-lg text-lp-soft">{s.text}</span>
              {at === i && playing && <span key={at} aria-hidden className="ez-bar absolute bottom-0 left-0 h-1 w-full origin-left bg-lp-accent" />}
            </button>
          </li>
        ))}
        <li><button type="button" onClick={() => setPlaying(!playing)} className="flex min-h-11 items-center gap-2 px-4 text-base font-semibold">{playing ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}{playing ? "Pause" : "Play"}</button></li>
      </ol>
      <figure aria-label={`Example screen for step ${at + 1}: ${STEPS[at].title}`} className="mx-auto w-full max-w-sm rounded-[2rem] border-8 border-lp-ink bg-lp-ground p-5 shadow-xl">
        <div key={at} className="ez-in flex min-h-[320px] flex-col justify-center">{screens[at]}</div>
      </figure>
    </div>
  );
}
