"use client";

import { useState } from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import { toast } from "sonner";

export async function uploadImage(file: Blob, name = "picture.png"): Promise<string | null> {
  const form = new FormData();
  form.append("file", file, name);
  const res = await fetch("/api/store/upload", { method: "POST", body: form }).catch(() => null);
  const data = await res?.json().catch(() => null);
  if (!res?.ok) { toast.error(data?.error ?? "The upload did not work. Try again."); return null; }
  return data.url;
}

/** Drop a picture, or click to choose. The address is sent with the surrounding form under `name`. */
export function ImageDrop({ label, name, value, onChange }: { label: string; name: string; value: string; onChange: (url: string) => void }) {
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(false);
  async function take(file?: File) {
    if (!file) return;
    setBusy(true);
    const url = await uploadImage(file, file.name);
    setBusy(false);
    if (url) onChange(url);
  }
  return (
    <div className="text-sm font-semibold text-slate-800">
      {label}
      <label onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files[0]); }}
        className={`mt-1 flex min-h-28 cursor-pointer items-center justify-center gap-3 rounded-xl border-2 border-dashed p-3 text-center focus-within:border-slate-900 ${over ? "border-slate-900 bg-slate-100" : "border-slate-300 bg-white"}`}>
        {value && <img src={value} alt="" className="h-20 w-20 rounded-lg object-cover" />}
        <span className="flex items-center gap-2 font-normal text-slate-600">{busy ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : <ImagePlus className="h-5 w-5" aria-hidden />}{busy ? "Uploading" : value ? "Drop a new picture or click" : "Drop a picture or click"}</span>
        <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="sr-only" onChange={(e) => take(e.target.files?.[0])} />
      </label>
      <input type="hidden" name={name} value={value} />
      {value && <button type="button" className="mt-1 text-xs font-medium text-rose-700 underline" onClick={() => onChange("")}>Remove picture</button>}
    </div>
  );
}
