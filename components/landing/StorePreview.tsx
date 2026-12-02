import { formatMoney } from "@/lib/store/money";

/** An example shop, drawn in code so it matches what the product really renders. */
const ITEMS = [
  { name: "Banarasi silk saree", price: 249900, cloth: ["#8e1f45", "#d9b56b"] },
  { name: "Cotton handloom saree", price: 89900, cloth: ["#1f5f6b", "#e9dcc3"] },
  { name: "Chanderi dupatta", price: 64900, cloth: ["#b4530a", "#fdeed6"] },
  { name: "Linen saree", price: 159900, cloth: ["#33472f", "#cdd8c4"] },
];

export function StorePreview() {
  return (
    <figure aria-label="Example of a store made with ReplyKaro" className="relative">
      <div className="rounded-2xl border border-black/10 bg-[#fff8f9] p-5 text-[#2c1218] shadow-xl sm:p-7">
        <p className="text-sm font-semibold">Sunrise Sarees</p>
        <p className="mt-3 text-2xl font-semibold tracking-tight">Handloom sarees from Jaipur</p>
        <ul className="mt-5 grid grid-cols-2 gap-3">
          {ITEMS.map((p) => (
            <li key={p.name} className="overflow-hidden rounded-xl bg-[#fbe9ed]">
              <div aria-hidden className="aspect-[4/3]" style={{ background: `repeating-linear-gradient(90deg, ${p.cloth[0]} 0 22px, ${p.cloth[1]} 22px 25px, ${p.cloth[0]} 25px 31px, ${p.cloth[1]} 31px 32px)` }} />
              <div className="p-3"><p className="truncate text-sm font-medium">{p.name}</p><p className="text-sm font-semibold tabular-nums">{formatMoney(p.price)}</p></div>
            </li>
          ))}
        </ul>
      </div>
      <div className="absolute -bottom-5 right-3 rounded-xl bg-lp-ink px-5 py-4 text-white shadow-lg sm:-right-3">
        <p className="text-sm text-white/70">New order #1001</p>
        <p className="text-lg font-semibold tabular-nums">{formatMoney(257900)}</p>
      </div>
      <figcaption className="mt-9 text-sm text-lp-soft">Example store</figcaption>
    </figure>
  );
}
