import Link from "next/link";
import { StoreTabs } from "@/components/store-admin/Tabs";
import { BLOCKS } from "@/lib/site/blocks";
import { requireStore } from "@/lib/store/owner";

export const metadata = { title: "Guide" };

const GUIDES: [string, string, string, string[]][] = [
  ["Open your shop", "/wa/store/templates", "Pick a template", ["Choose the template closest to your business", "In the page builder, replace the sample words with yours", "Press Publish"]],
  ["Add products", "/wa/store/products", "Open Products", ["Press Add product and enter the name and price", "Drop a photo on the photo box", "For sizes or choices, type them separated by commas, like S, M, L"]],
  ["Get paid", "/wa/store/settings", "Open Payments", ["Cash on delivery is on already", "To take UPI and cards, paste your Razorpay Key ID and Key Secret", "Place a small test order yourself"]],
  ["Add a page", "/wa/store/pages", "Open Pages", ["Press New page, or start from a draft such as Refunds", "Press Design to build it with blocks", "Tick Show in the store menu"]],
  ["Be found on Google", "/wa/store/design", "Open Design and SEO", ["Write a search title and description", "Describe every product in your own words", "Add your site to Google Search Console and paste the code"]],
];

export default async function HelpPage() {
  await requireStore();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">Guide</h1><StoreTabs />
      <div className="grid gap-4 md:grid-cols-2">{GUIDES.map(([title, href, action, steps]) => <section key={title} className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="text-lg font-bold">{title}</h2><ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-slate-700">{steps.map((s) => <li key={s}>{s}</li>)}</ol><Link href={href} className="mt-3 inline-block py-2 text-sm font-bold text-emerald-700 underline">{action}</Link></section>)}</div>
      <section className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="text-lg font-bold">What each block does</h2><dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">{Object.entries(BLOCKS).map(([k, b]) => <div key={k}><dt className="font-bold">{b.label}</dt><dd className="text-slate-600">{b.help}</dd></div>)}</dl></section>
    </div>
  );
}
