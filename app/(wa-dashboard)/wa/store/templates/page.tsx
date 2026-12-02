import { TemplateGallery } from "@/components/store-admin/TemplateGallery";
import { StoreTabs } from "@/components/store-admin/Tabs";
import { requireStore } from "@/lib/store/owner";
import { listPlatformTemplates } from "@/lib/site/ops";
import { storeDb } from "@/lib/store/data";
import { SITE_TEMPLATES } from "@/lib/site/templates";

export const metadata = { title: "Templates" };

export default async function StoreTemplatesPage() {
  await requireStore();
  return <div className="space-y-6"><div><h1 className="text-2xl font-extrabold text-slate-900">Templates</h1><p className="mt-1 text-sm text-slate-500">{SITE_TEMPLATES.length} starting designs. Pick the closest one, then change anything.</p></div><StoreTabs /><TemplateGallery canUse featured={await listPlatformTemplates(storeDb())} /></div>;
}
