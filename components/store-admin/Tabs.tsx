"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [["Overview", "/wa/store"], ["Page builder", "/wa/store/editor/home"], ["Templates", "/wa/store/templates"], ["Orders", "/wa/store/orders"], ["Products", "/wa/store/products"], ["Offers", "/wa/store/offers"], ["Design & SEO", "/wa/store/design"], ["Pages", "/wa/store/pages"], ["Emails", "/wa/store/emails"], ["Payments & domain", "/wa/store/settings"], ["Edit with Claude", "/wa/store/claude"], ["Guide", "/wa/store/help"]];

export function StoreTabs() {
  const path = usePathname();
  return (
    <nav aria-label="Store" className="flex gap-2 overflow-x-auto pb-1">
      {TABS.map(([label, href]) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined} className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-bold ${path === href ? "bg-slate-900 text-white" : "border border-slate-200 bg-white text-slate-700"}`}>{label}</Link>)}
    </nav>
  );
}
