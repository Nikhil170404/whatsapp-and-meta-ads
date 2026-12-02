import { Render } from "@puckeditor/core/rsc";
import type { SiteData } from "@/lib/site/blocks";
import { fillSite, type SiteValues } from "@/lib/site/fill";
import { siteConfig, type SiteMeta } from "./config";

export function SitePage({ data, meta, values }: { data: SiteData; meta: SiteMeta; values: SiteValues }) {
  return <Render config={siteConfig()} data={fillSite(data, values) as any} metadata={meta} />;
}
