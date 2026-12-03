"use client";

import { createContext, useContext } from "react";
import { ENGLISH, LANGUAGES, type Words } from "@/lib/store/i18n";

const Ctx = createContext<Words>(ENGLISH);
export const WordsProvider = ({ words, children }: { words: Words; children: React.ReactNode }) => <Ctx.Provider value={words}>{children}</Ctx.Provider>;
export const useWords = () => useContext(Ctx);

export function LanguagePicker({ current }: { current: string }) {
  return (
    <label className="inline-flex items-center gap-2 text-sm">
      <span className="sr-only">Language</span>
      <select value={current} onChange={(e) => { document.cookie = `shop_lang=${e.target.value}; path=/; max-age=31536000; samesite=lax`; window.location.reload(); }} className="min-h-10 rounded-lg border border-[var(--shop-ink)]/20 bg-[var(--shop-bg)] px-2">
        {Object.entries(LANGUAGES).map(([id, l]) => <option key={id} value={id} lang={id}>{l.name}</option>)}
      </select>
    </label>
  );
}
