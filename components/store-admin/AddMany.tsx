"use client";

import { useState } from "react";
import { nameFromFile, parseRows, type ImportRow } from "@/lib/store/import";
import { uploadImage } from "./ImageDrop";
import { card, ghost, input, primary, useSave } from "./ui";

const empty: ImportRow = { name: "", price: "", category: "", stock: "", options: "" };

/** Add many products: drop a pile of photos, or paste rows from a spreadsheet. Check, then add. */
export function AddMany({ onDone }: { onDone: () => void }) {
  const { busy, save } = useSave();
  const [rows, setRows] = useState<ImportRow[]>([]);
  const [text, setText] = useState("");
  const [uploading, setUploading] = useState(0);
  async function photos(files: File[]) {
    for (const f of files.slice(0, 50)) {
      setUploading((n) => n + 1);
      const url = await uploadImage(f, f.name);
      setUploading((n) => n - 1);
      if (url) setRows((r) => [...r, { ...empty, name: nameFromFile(f.name), image_url: url }]);
    }
  }
  const change = (i: number, k: keyof ImportRow, v: string) => setRows((r) => r.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  return (
    <section className={`${card} space-y-4`}>
      <h2 className="text-lg font-bold">Add many products</h2>
      <label onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); photos([...e.dataTransfer.files]); }} className="flex min-h-28 cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-slate-300 p-4 text-center text-sm text-slate-600">
        {uploading ? "Uploading photos" : "Drop many photos here, or click. Each photo becomes a product, named after the file."}
        <input type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif" className="sr-only" onChange={(e) => photos([...(e.target.files ?? [])])} />
      </label>
      <label className="block text-sm font-semibold">Or paste from a spreadsheet: name, price, category, stock, sizes
        <textarea rows={4} value={text} onChange={(e) => setText(e.target.value)} className={`${input} font-mono text-sm`} placeholder={"Cotton shirt, 899, Shirts, 20, S, M, L\nBlue jeans, 1299, Jeans"} />
      </label>
      <button type="button" className={ghost} disabled={!text.trim()} onClick={() => { setRows((r) => [...r, ...parseRows(text)]); setText(""); }}>Read these rows</button>
      {rows.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm"><thead><tr>{["", "Name", "Price", "Category", "Stock", "Sizes", ""].map((h, i) => <th key={i} className="p-1">{h}</th>)}</tr></thead>
            <tbody>{rows.map((r, i) => <tr key={i}><td className="p-1">{r.image_url ? <img src={r.image_url} alt="" className="h-10 w-10 rounded object-cover" /> : null}</td>{(["name", "price", "category", "stock", "options"] as const).map((k) => <td key={k} className="p-1"><input aria-label={`${k} row ${i + 1}`} value={r[k]} onChange={(e) => change(i, k, e.target.value)} className="w-full min-w-16 rounded-lg border border-slate-300 px-2 py-1.5" /></td>)}<td className="p-1"><button type="button" aria-label={`Remove row ${i + 1}`} className={ghost} onClick={() => setRows(rows.filter((_, j) => j !== i))}>×</button></td></tr>)}</tbody>
          </table>
        </div>
      )}
      <div className="flex justify-end gap-2"><button type="button" className={ghost} onClick={onDone}>Close</button><button type="button" disabled={busy || !rows.length || uploading > 0} className={primary} onClick={async () => { if (await save("/api/store/products/import", "POST", { products: rows }, `${rows.length} products added`)) onDone(); }}>Add {rows.length || ""} products</button></div>
    </section>
  );
}
