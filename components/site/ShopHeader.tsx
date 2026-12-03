import Link from "next/link";

export function ShopHeader({ style, name, logo, home, whatsapp, chatWord = "Chat" }: { chatWord?: string; style: string; name: string; logo: string | null; home: string; whatsapp: string | null }) {
  const bar = style === "bar";
  const centre = style === "center";
  const line = style === "line";
  const chat = bar ? "bg-[var(--shop-on-accent)] text-[var(--shop-accent)]" : line ? "border border-[var(--shop-ink)]/30" : "bg-[var(--shop-card)]";
  return (
    <header className={`sticky top-0 z-30 ${bar ? "bg-[var(--shop-accent)] text-[var(--shop-on-accent)]" : "bg-[var(--shop-bg)]"} ${line || centre ? "border-b border-[var(--shop-ink)]/15" : ""}`}>
      <div className={`mx-auto h-16 max-w-6xl items-center gap-3 px-4 sm:px-5 ${centre ? "grid grid-cols-[72px_1fr_72px]" : "flex justify-between"}`}>
        {centre && <span aria-hidden />}
        <Link href={home} className={`flex min-w-0 items-center gap-3 ${centre ? "justify-center text-center" : ""}`}>
          {logo && <img src={logo} alt="" className="h-10 w-10 shrink-0 rounded-lg object-cover" />}
          <span className={`line-clamp-2 leading-tight ${line ? "text-sm font-semibold uppercase tracking-[0.18em]" : centre ? "text-xl font-semibold" : "text-lg font-semibold tracking-tight sm:text-xl"}`}>{name}</span>
        </Link>
        {whatsapp ? <a href={`https://wa.me/${whatsapp}`} rel="nofollow noopener" target="_blank" aria-label="Chat on WhatsApp" className={`inline-flex min-h-10 shrink-0 items-center justify-center rounded-lg px-4 text-sm font-semibold ${chat}`}>{chatWord}<span className="hidden sm:inline">{centre ? "" : " · WhatsApp"}</span></a> : centre ? <span aria-hidden /> : null}
      </div>
    </header>
  );
}
