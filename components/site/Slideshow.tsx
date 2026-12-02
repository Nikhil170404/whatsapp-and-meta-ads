"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

export function Slideshow({ slides }: { slides: { image: string; caption: React.ReactNode }[] }) {
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);
  const n = slides.length;
  useEffect(() => { if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false); }, []);
  useEffect(() => {
    if (!playing || held || n < 2) return;
    const t = setInterval(() => setAt((i) => (i + 1) % n), 4500);
    return () => clearInterval(t);
  }, [playing, held, n]);
  if (!n) return null;
  const now = at % n;
  const btn = "flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-white";
  return (
    <section aria-roledescription="carousel" aria-label="Pictures" className="relative overflow-hidden rounded-2xl" onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
      <div className="relative aspect-[4/3] sm:aspect-[2/1]">
        {slides.map((s, i) => (
          <figure key={i} aria-hidden={i !== now} className={`absolute inset-0 transition-opacity duration-700 ${i === now ? "opacity-100" : "opacity-0"}`}>
            <img src={s.image} alt={typeof s.caption === "string" ? s.caption : ""} className="h-full w-full object-cover" />
            {s.caption ? <figcaption className="absolute left-0 top-0 m-3 rounded-lg bg-black/60 px-3 py-2 text-sm font-medium text-white">{s.caption}</figcaption> : null}
          </figure>
        ))}
      </div>
      {n > 1 && (
        <div className="absolute bottom-3 right-3 flex gap-2">
          <button type="button" className={btn} aria-label="Previous picture" onClick={() => setAt((now + n - 1) % n)}><ChevronLeft className="h-5 w-5" /></button>
          <button type="button" className={btn} aria-label={playing ? "Pause" : "Play"} onClick={() => setPlaying(!playing)}>{playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}</button>
          <button type="button" className={btn} aria-label="Next picture" onClick={() => setAt((now + 1) % n)}><ChevronRight className="h-5 w-5" /></button>
        </div>
      )}
    </section>
  );
}
