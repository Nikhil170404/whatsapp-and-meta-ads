import { Design } from "@/components/store-admin/Design";
import { StoreTabs } from "@/components/store-admin/Tabs";
import { requireStore } from "@/lib/store/owner";
import { toOwnerStore } from "@/lib/store/types";

export const metadata = { title: "Store design and SEO" };

export default async function DesignPage() {
  const { store } = await requireStore();
  return <div className="space-y-6"><h1 className="text-2xl font-extrabold text-slate-900">Design and SEO</h1><StoreTabs /><Design store={toOwnerStore(store)} /></div>;
}
