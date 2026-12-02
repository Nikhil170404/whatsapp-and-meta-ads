import { notFound } from "next/navigation";
import { Editor } from "@/components/site/Editor";
import { makeSite } from "@/lib/site/blocks";
import { readPage } from "@/lib/site/ops";
import { listProducts, storeDb } from "@/lib/store/data";
import { requireStore } from "@/lib/store/owner";
import { shopVars } from "@/lib/store/themes";

export const metadata = { title: "Page builder" };

export default async function EditorPage({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  const { store } = await requireStore();
  const found = await readPage(storeDb(), store, page);
  if (!found.ok) notFound();
  const p = found.data;
  // Start from the saved work; a page that has never been built starts from what it already says.
  const initial = p.draft ?? p.published ?? (p.slug
    ? makeSite([["Heading", { text: p.name, size: "large" }], ["Text", { text: (p.text || "Write your page here.").slice(0, 5000) }]])
    : makeSite([["Hero", { title: store.tagline || store.name, text: store.about?.slice(0, 300) || "Say what you sell and who it is for.", image: store.banner_url ?? "" }], ["Products", { layout: store.layout === "showcase" ? "large" : store.layout === "menu" ? "menu" : "grid", filter: store.category_nav }]]));
  return <Editor key={page} pageId={page} pageName={p.name} initial={initial} vars={shopVars(store.theme, store.accent_color)} viewUrl={`/s/${store.slug}${p.slug ? `/page/${p.slug}` : ""}`} meta={{ products: await listProducts(store.id), currency: store.currency, base: `/s/${store.slug}` }} />;
}
