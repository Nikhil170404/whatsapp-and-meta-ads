import { cache } from "react";
import { getSupabaseAdmin } from "@/lib/supabase/client";
import { applyOffers, type Offer } from "./offers";
import type { Product, Store, StorePage } from "./types";

export const storeDb = () => getSupabaseAdmin() as any;

/** Looks a shop up by its address; "~host" means the request came in on the shop's own domain. */
export const getPublicStore = cache(async (param: string): Promise<Store | null> => {
  const key = decodeURIComponent(param).toLowerCase();
  const query = storeDb().from("stores").select("*").eq("is_published", true).eq("is_suspended", false);
  const { data, error } = key.startsWith("~")
    ? await query.eq("custom_domain", key.slice(1).replace(/^www\./, "")).eq("domain_verified", true).maybeSingle()
    : await query.eq("slug", key).maybeSingle();
  if (error) throw new Error(error.message);
  return data;
});

/** Path prefix for links inside a shop page. */
export const shopBase = (param: string) => (decodeURIComponent(param).startsWith("~") ? "" : `/s/${param}`);

export async function listProducts(storeId: string, activeOnly = true): Promise<Product[]> {
  let q = storeDb().from("store_products").select("*").eq("store_id", storeId);
  if (activeOnly) q = q.eq("is_active", true);
  const { data, error } = await q.order("created_at", { ascending: false }).limit(500);
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getOwnStore(userId: string): Promise<Store | null> {
  const { data, error } = await storeDb().from("stores").select("*").eq("user_id", userId).maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

export async function userPlan(userId: string): Promise<string> {
  const { data } = await storeDb().from("users").select("plan_type").eq("id", userId).maybeSingle();
  return data?.plan_type ?? "free";
}

export async function listPages(storeId: string): Promise<StorePage[]> {
  const { data, error } = await storeDb().from("store_pages").select("*").eq("store_id", storeId).order("position").order("title").limit(50);
  if (error) throw new Error(error.message);
  return data ?? [];
}

export const listOffers = cache(async (storeId: string): Promise<Offer[]> => {
  const { data, error } = await storeDb().from("store_offers").select("*").eq("store_id", storeId).order("created_at", { ascending: false }).limit(100);
  if (error) throw new Error(error.message);
  return data ?? [];
});

/** Products as a shopper sees them, with running sales taken off. */
export async function listShopProducts(storeId: string): Promise<Product[]> {
  const [products, offers] = await Promise.all([listProducts(storeId), listOffers(storeId)]);
  return applyOffers(products, offers);
}
