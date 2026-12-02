export type Currency = "INR" | "USD";

/** Smallest unit (paise, cents) to a price a person reads. */
export function formatMoney(minor: number, currency: Currency = "INR"): string {
  return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: minor % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(minor / 100);
}

/** "499", "1,299.50" to the smallest unit; null when it is not a usable amount. */
export function toMinor(input: unknown): number | null {
  const text = String(input ?? "").replace(/,/g, "").trim();
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(text)) return null;
  return Math.round(Number(text) * 100);
}

export const fromMinor = (minor: number | null | undefined) => (minor == null ? "" : String(minor / 100));
