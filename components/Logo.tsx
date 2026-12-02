/** A shopping bag whose base turns into a speech tail: a shop that answers. Same drawing as app/icon.svg. */
export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <rect width="64" height="64" rx="14" fill="#25D366" />
      <path d="M15 23h34v24H29l-11 8v-8h-3z" fill="#0c1a12" />
      <path d="M24 25v-5a8 8 0 0 1 16 0v5" fill="none" stroke="#0c1a12" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M25 33a7 7 0 0 0 14 0" fill="none" stroke="#25D366" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}
