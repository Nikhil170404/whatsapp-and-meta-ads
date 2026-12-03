import Link from "next/link";
import { SITE_TEMPLATES } from "@/lib/site/templates";

export function TemplateStrip() {
  const show = ["restaurant", "fashion", "grocery", "jewellery", "bakery", "footwear", "cafe", "photography"];
  return (
    <ul className="mt-8 flex snap-x gap-4 overflow-x-auto pb-4">
      {SITE_TEMPLATES.filter((t) => show.includes(t.id)).map((t) => (
        <li key={t.id} className="w-60 shrink-0 snap-start sm:w-72">
          <Link href={`/templates/${t.id}`} className="group block">
            <span className="block overflow-hidden"><img src={`/thumbs/${t.id}-${t.theme}.jpg`} alt={`${t.name} website template`} loading="lazy" className="aspect-[39/64] w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]" /></span>
            <span className="mt-3 block text-lg font-semibold">{t.name}</span>
            <span className="block text-base text-lp-soft">See the live preview</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
