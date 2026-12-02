import Link from "next/link";
import { CopyText } from "@/components/store-admin/CopyText";
import { StoreTabs } from "@/components/store-admin/Tabs";
import { userPlan } from "@/lib/store/data";
import { requireStore } from "@/lib/store/owner";
import { PLATFORM_URL } from "@/lib/store/seo";

export const metadata = { title: "Edit with your Claude" };

export default async function ClaudePage() {
  const { session } = await requireStore();
  const plan = await userPlan(session.id);
  const paid = plan !== "free" && plan !== "expired";
  const url = `${PLATFORM_URL}/api/mcp`;
  const box = "rounded-2xl border border-slate-200 bg-white p-5";
  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-extrabold text-slate-900">Edit with your Claude</h1><p className="mt-1 text-sm text-slate-500">Connect your own Claude account and ask it to build pages. ReplyKaro does not supply the AI, and your Claude plan covers its use.</p></div>
      <StoreTabs />
      {!paid && <p className="rounded-2xl bg-amber-50 p-4 text-sm font-semibold text-amber-900">Connecting needs the Growth or Pro plan. <Link href="/wa/billing" className="underline">See plans</Link></p>}
      <section className={box}><h2 className="text-lg font-bold">1. Create your key</h2><p className="mt-1 text-sm text-slate-600">The key gives full access to your ReplyKaro account, including WhatsApp tools. Do not share it.</p><Link href="/wa/integrate" className="mt-2 inline-block py-2 text-sm font-bold text-emerald-700 underline">Open API and integrations</Link></section>
      <section className={box}>
        <h2 className="text-lg font-bold">2. Connect</h2>
        <h3 className="mt-3 text-sm font-bold">Claude Code</h3>
        <CopyText text={`claude mcp add --transport http replykaro ${url} --header "Authorization: Bearer YOUR_KEY"`} />
        <h3 className="mt-4 text-sm font-bold">claude.ai</h3>
        <ol className="mt-1 list-decimal space-y-1 pl-5 text-sm text-slate-700"><li>Open Connectors, choose Add, then Add custom connector</li><li>Enter the address below</li><li>Choose No sign-in, then under Request headers add authorization with the value: Bearer, a space, and your key</li><li>If you see no Request headers section, your Claude account does not have it yet. Use Claude Code</li></ol>
        <CopyText text={url} />
      </section>
      <section className={box}><h2 className="text-lg font-bold">3. Ask for what you want</h2><CopyText text="Read my store and the ReplyKaro page guide. Then draft a new home page for my business. Ask me for any facts you need and do not publish until I say yes." /><p className="mt-3 text-sm text-slate-600">Claude saves drafts. Open the page builder to check them, then press Publish. Claude can build with the blocks you see in the builder; it cannot add custom code.</p></section>
    </div>
  );
}
