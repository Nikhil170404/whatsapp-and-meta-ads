import { checkRateLimit } from "@/lib/rate-limit-middleware";

const hits = new Map<string, { n: number; until: number }>();

/** A per-server limit that holds even without Redis. Redis, when set, limits across servers. */
export function localAllow(key: string, max = 20, windowMs = 60_000, now = Date.now()): boolean {
  if (hits.size > 5000) for (const [k, v] of hits) if (v.until <= now) hits.delete(k);
  const h = hits.get(key);
  if (!h || h.until <= now) { hits.set(key, { n: 1, until: now + windowMs }); return true; }
  return ++h.n <= max;
}

/** Limits anonymous visitors by address. */
export async function shopperAllowed(req: Request, scope: string) {
  const ip = req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const key = `shop:${scope}:${ip}`;
  return localAllow(key) && (await checkRateLimit("auth", key)).success;
}
