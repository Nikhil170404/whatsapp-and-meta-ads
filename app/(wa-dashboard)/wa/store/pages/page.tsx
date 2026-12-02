import { Pages } from "@/components/store-admin/Pages";
import { StoreTabs } from "@/components/store-admin/Tabs";
import { listPages } from "@/lib/store/data";
import { requireStore } from "@/lib/store/owner";

export const metadata = { title: "Store pages" };

export default async function StorePagesPage() {
  const { store } = await requireStore();
  return <div className="space-y-6"><h1 className="text-2xl font-extrabold text-slate-900">Pages</h1><StoreTabs /><Pages pages={await listPages(store.id)} shop={store.name} /></div>;
}
