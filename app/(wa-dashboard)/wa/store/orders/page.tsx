import { Orders } from "@/components/store-admin/Orders";
import { StoreTabs } from "@/components/store-admin/Tabs";
import { storeDb } from "@/lib/store/data";
import { reconcilePayments } from "@/lib/store/orders";
import { requireStore } from "@/lib/store/owner";

export const metadata = { title: "Orders" };

export default async function OrdersPage() {
  const { store } = await requireStore();
  const { data, error } = await storeDb().from("store_orders").select("*").eq("store_id", store.id).order("created_at", { ascending: false }).limit(100);
  if (error) throw new Error(error.message);
  await reconcilePayments(store, data ?? []);
  return <div className="space-y-6"><h1 className="text-2xl font-extrabold text-slate-900">Orders</h1><StoreTabs /><Orders orders={data ?? []} /></div>;
}
