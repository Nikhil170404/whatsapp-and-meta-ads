import { redirect } from "next/navigation";
import { CreateStore } from "@/components/store-admin/CreateStore";
import { StoreTabs } from "@/components/store-admin/Tabs";
import { getSession } from "@/lib/auth/session";
import { getOwnStore, listProducts, storeDb } from "@/lib/store/data";
import { formatMoney } from "@/lib/store/money";
import { reconcilePayments } from "@/lib/store/orders";
import { seoChecks, storeUrl } from "@/lib/store/seo";
import { paymentMethods } from "@/lib/store/types";

export const metadata = { title: "My store" };

export default async function StorePage() {
  const session = await getSession();
  if (!session) redirect("/signin");
  const store = await getOwnStore(session.id);
  if (!store) return <CreateStore />;

  const { data: pending } = await storeDb().from("store_orders").select("*").eq("store_id", store.id).eq("payment_status", "unpaid").not("provider_ref", "is", null).order("created_at", { ascending: false }).limit(10);
  await reconcilePayments(store, pending ?? []);
  const [{ data: stats, error }, products] = await Promise.all([storeDb().rpc("store_stats", { p_store: store.id, p_days: 30 }), listProducts(store.id, false)]);
  if (error) throw new Error(error.message);
  const money = (n: number) => formatMoney(Number(n), store.currency);
  const daily: { day: string; revenue: number; orders: number }[] = stats.daily ?? [];
  const peak = Math.max(1, ...daily.map((d) => d.revenue));
  const seo = seoChecks(store, products);
  const url = storeUrl(store);
  const todo = [
    ...(products.length ? [] : ["Add your first product."]),
    ...(paymentMethods(store).length ? [] : ["Turn on a way to get paid."]),
  ];
  const tiles = [["Revenue, last 30 days", money(stats.revenue_period)], ["Revenue, all time", money(stats.revenue_total)], ["Orders", String(stats.orders_total)], ["To ship", String(stats.to_ship)], ["Waiting for payment", money(stats.unpaid_amount)]];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-extrabold text-slate-900">{store.name}</h1>
          <a href={`/s/${store.slug}`} target="_blank" className="break-all text-sm font-semibold text-emerald-700 underline">{url}</a></div>
        <a href={`https://wa.me/?text=${encodeURIComponent(`Order online from ${store.name}: ${url}`)}`} target="_blank" rel="noopener" className="rounded-xl bg-[#25D366] px-4 py-2.5 text-sm font-bold text-slate-950">Share on WhatsApp</a>
      </div>
      <StoreTabs />
      {store.is_suspended && <p role="alert" className="rounded-2xl bg-rose-50 p-4 text-sm text-rose-800">This store is paused by ReplyKaro. Contact support.</p>}
      {todo.length > 0 && <ul className="rounded-2xl bg-amber-50 p-4 text-sm font-semibold text-amber-900">{todo.map((t) => <li key={t}>{t}</li>)}</ul>}
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {tiles.map(([k, v]) => <div key={k} className="rounded-2xl border border-slate-200 bg-white p-4"><dt className="text-xs font-semibold text-slate-500">{k}</dt><dd className="mt-1 text-xl font-extrabold tabular-nums text-slate-900">{v}</dd></div>)}
      </dl>
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-bold">Paid sales, last 30 days</h2>
        <div className="mt-4 flex h-40 items-end gap-1" role="img" aria-label={`Paid sales for the last 30 days, ${money(stats.revenue_period)} in total`}>
          {daily.map((d) => <div key={d.day} title={`${d.day}: ${money(d.revenue)} (${d.orders} orders)`} className="flex-1 rounded-t bg-emerald-500" style={{ height: `${Math.max(2, (d.revenue / peak) * 100)}%`, opacity: d.revenue ? 1 : 0.2 }} />)}
        </div>
        <div className="mt-2 flex justify-between text-xs text-slate-500"><span>{daily[0]?.day}</span><span>{daily.at(-1)?.day}</span></div>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-bold">Search readiness: {seo.score} out of 100</h2>
        <p className="mt-1 text-sm text-slate-500">This checks your pages. It cannot promise a position in Google.</p>
        <ul className="mt-3 space-y-2 text-sm">{seo.checks.filter((c) => !c.ok).map((c) => <li key={c.label}><b>{c.label}.</b> {c.fix}</li>)}</ul>
      </section>
    </div>
  );
}
