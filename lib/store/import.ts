/** Reads pasted rows (from a spreadsheet or CSV) into products: name, price, category, stock, sizes. */
export interface ImportRow { name: string; price: string; category: string; stock: string; options: string; image_url?: string }

export function parseRows(text: string): ImportRow[] {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  return lines.flatMap((line, i) => {
    const sep = line.includes("\t") ? "\t" : ",";
    const cells: string[] = [];
    let cell = "", quoted = false;
    for (let c = 0; c < line.length; c++) {
      const ch = line[c];
      if (ch === '"') { if (quoted && line[c + 1] === '"') { cell += '"'; c++; } else quoted = !quoted; }
      else if (ch === sep && !quoted) { cells.push(cell); cell = ""; }
      else cell += ch;
    }
    cells.push(cell);
    const [name = "", price = "", category = "", stock = "", ...rest] = cells.map((v) => v.trim());
    if (i === 0 && /^name$/i.test(name)) return [];
    return [{ name, price: price.replace(/^[₹$]\s*/, ""), category, stock, options: rest.join(", ") }];
  });
}

export const nameFromFile = (file: string) => file.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 120);
