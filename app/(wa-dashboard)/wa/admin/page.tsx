import { notFound } from "next/navigation";
import { AdminTemplates, SuspendButton } from "@/components/store-admin/AdminShops";
import { listPlatformTemplates } from "@/lib/site/ops";
import { getPlatformAdmin } from "@/lib/store/admin";
import { storeDb } from "@/lib/store/data";
import { formatMoney } from "@/lib/store/money";

export const metadata = { title: "Platform admin", robots: { index: false } };

export default async function AdminPage() {
  if (!(await getPlatformAdmin())) notFound();
  const db = storeDb();
  const count = (table: string) => db.from(table).select("id", { count: "exact", head: true });
  const [users, paying, stores, orders, list] = await Promise.all([
    count("users"), count("users").in("plan_type", ["starter", "pro"]), count("stores"), count("store_orders"),
    db.from("stores").select("id, name, slug, currency, is_suspended, is_published, custom_domain, created_at, users(email, plan_type)").order("created_at", { ascending: false }).limit(100),
  ]);
  if (list.error) throw new Error(list.error.message);
  const rows = await Promise.all((list.data ?? []).map(async (s: any) => ({ ...s, stats: (await db.rpc("store_stats", { p_store: s.id, p_days: 30 })).data })));
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">Platform admin</h1>
      <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[["Accounts", users.count], ["Paying accounts", paying.count], ["Stores", stores.count], ["Orders", orders.count]].map(([k, v]) => <div key={String(k)} className="rounded-2xl border border-slate-200 bg-white p-4"><dt className="text-xs font-semibold text-slate-500">{k}</dt><dd className="mt-1 text-xl font-extrabold tabular-nums">{v ?? 0}</dd></div>)}
      </dl>
      <AdminTemplates templates={await listPlatformTemplates(db)} />
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-slate-50 text-xs font-bold text-slate-500"><tr>{["Store", "Owner", "Plan", "Orders", "Sales, 30 days", ""].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((s: any) => (
              <tr key={s.id}>
                <td className="px-4 py-3"><a href={`/s/${s.slug}`} target="_blank" className="font-semibold underline">{s.name}</a>{s.custom_domain ? <div className="text-xs text-slate-500">{s.custom_domain}</div> : null}</td>
                <td className="px-4 py-3">{s.users?.email ?? "—"}</td><td className="px-4 py-3">{s.users?.plan_type ?? "free"}</td>
                <td className="px-4 py-3 tabular-nums">{s.stats?.orders_total ?? 0}</td><td className="px-4 py-3 tabular-nums">{formatMoney(Number(s.stats?.revenue_period ?? 0), s.currency)}</td>
                <td className="px-4 py-3"><SuspendButton id={s.id} suspended={s.is_suspended} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
