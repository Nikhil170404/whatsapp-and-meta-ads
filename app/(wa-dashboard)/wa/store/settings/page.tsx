import { Settings } from "@/components/store-admin/Settings";
import { StoreTabs } from "@/components/store-admin/Tabs";
import { userPlan } from "@/lib/store/data";
import { domainsConfigured } from "@/lib/store/domains";
import { storeLimits } from "@/lib/store/limits";
import { requireStore } from "@/lib/store/owner";
import { toOwnerStore } from "@/lib/store/types";

export const metadata = { title: "Payments and domain" };

export default async function SettingsPage() {
  const { session, store } = await requireStore();
  const limits = storeLimits(await userPlan(session.id));
  return <div className="space-y-6"><h1 className="text-2xl font-extrabold text-slate-900">Payments and domain</h1><StoreTabs /><Settings store={toOwnerStore(store)} canDomain={limits.customDomain} domainsReady={domainsConfigured()} /></div>;
}
