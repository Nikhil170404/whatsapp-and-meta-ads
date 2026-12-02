import { Products } from "@/components/store-admin/Products";
import { StoreTabs } from "@/components/store-admin/Tabs";
import { listProducts, userPlan } from "@/lib/store/data";
import { storeLimits } from "@/lib/store/limits";
import { requireStore } from "@/lib/store/owner";

export const metadata = { title: "Products" };

export default async function ProductsPage() {
  const { session, store } = await requireStore();
  const [products, plan] = await Promise.all([listProducts(store.id, false), userPlan(session.id)]);
  return <div className="space-y-6"><h1 className="text-2xl font-extrabold text-slate-900">Products</h1><StoreTabs /><Products products={products} currency={store.currency} limit={storeLimits(plan).products} /></div>;
}
