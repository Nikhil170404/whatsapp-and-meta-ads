/** What each subscription allows for the online store. */
export const STORE_LIMITS: Record<string, { products: number; customDomain: boolean; hideBadge: boolean }> = {
  free: { products: 10, customDomain: false, hideBadge: false },
  starter: { products: 200, customDomain: true, hideBadge: false },
  pro: { products: 100_000, customDomain: true, hideBadge: true },
};

export const storeLimits = (plan: string | null | undefined) => STORE_LIMITS[(plan ?? "free").toLowerCase()] ?? STORE_LIMITS.free;
