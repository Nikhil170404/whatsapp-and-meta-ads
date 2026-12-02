"use client";

import { toast } from "sonner";
import { ghost } from "./ui";

export function CopyText({ text }: { text: string }) {
  return <div className="mt-2 flex items-start gap-2"><pre className="min-w-0 flex-1 overflow-x-auto whitespace-pre-wrap break-all rounded-xl bg-slate-900 p-3 text-xs text-slate-100">{text}</pre><button type="button" className={ghost} onClick={() => navigator.clipboard.writeText(text).then(() => toast.success("Copied"))}>Copy</button></div>;
}
