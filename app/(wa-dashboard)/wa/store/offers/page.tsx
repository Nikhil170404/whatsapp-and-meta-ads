import { Offers } from "@/components/store-admin/Offers";
import { StoreTabs } from "@/components/store-admin/Tabs";
import { listOffers, listProducts } from "@/lib/store/data";
import { requireStore } from "@/lib/store/owner";

export const metadata = { title: "Offers" };

export default async function OffersPage() {
  const { store } = await requireStore();
  const [offers, products] = await Promise.all([listOffers(store.id), listProducts(store.id, false)]);
  return <div className="space-y-6"><h1 className="text-2xl font-extrabold text-slate-900">Offers and discount codes</h1><StoreTabs /><Offers offers={offers} currency={store.currency} products={products.map((p) => ({ id: p.id, name: p.name, category: p.category }))} /></div>;
}
