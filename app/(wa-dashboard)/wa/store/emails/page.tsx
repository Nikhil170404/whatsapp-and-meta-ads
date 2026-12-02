import { Emails } from "@/components/store-admin/Emails";
import { StoreTabs } from "@/components/store-admin/Tabs";
import { requireStore } from "@/lib/store/owner";
import { toOwnerStore } from "@/lib/store/types";

export const metadata = { title: "Order emails" };

export default async function EmailsPage() {
  const { store } = await requireStore();
  return <div className="space-y-6"><h1 className="text-2xl font-extrabold text-slate-900">Order emails</h1><StoreTabs /><Emails store={toOwnerStore(store)} ready={!!(process.env.RESEND_API_KEY && process.env.EMAIL_FROM)} /></div>;
}
