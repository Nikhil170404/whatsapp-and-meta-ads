/** Which hostnames belong to the platform itself; anything else is a shop's own domain. */
const PLATFORM = ["replykaro.in", "www.replykaro.in", "localhost", "127.0.0.1"];

export const bareHost = (host: string | null | undefined) => (host ?? "").toLowerCase().split(":")[0].replace(/\.$/, "");

export function isPlatformHost(host: string | null | undefined, appUrl = process.env.NEXT_PUBLIC_APP_URL): boolean {
  const h = bareHost(host);
  if (!h || PLATFORM.includes(h) || h.endsWith(".vercel.app") || h.endsWith(".railway.app")) return true;
  if (/^\d+\.\d+\.\d+\.\d+$/.test(h)) return true;
  try {
    return !!appUrl && new URL(appUrl).hostname.toLowerCase() === h;
  } catch {
    return false;
  }
}

/** The internal path that serves `pathname` on a shop's own domain, or null to leave it alone. */
export function customDomainPath(host: string, pathname: string): string | null {
  if (pathname.startsWith("/api/") || pathname.startsWith("/_next/") || pathname.startsWith("/s/")) return null;
  return `/s/~${bareHost(host)}${pathname === "/" ? "" : pathname}`;
}

export function normaliseDomain(input: unknown): string | null {
  const h = bareHost(String(input ?? "").trim().replace(/^https?:\/\//i, "").split("/")[0]);
  if (h.length > 253 || !/^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/.test(h)) return null;
  return isPlatformHost(h) || h.endsWith(".replykaro.in") || h.endsWith(".replykaro.com") ? null : h;
}
