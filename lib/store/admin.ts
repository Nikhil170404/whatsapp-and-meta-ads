import { getSession } from "@/lib/auth/session";
import { isAdminEmail } from "@/lib/whatsapp/connect-credentials";
import { storeDb } from "./data";

/** The platform owner: the signed-in account's stored email must be listed in ADMIN_EMAILS. */
export async function getPlatformAdmin() {
  const session = await getSession();
  if (!session) return null;
  const { data } = await storeDb().from("users").select("email").eq("id", session.id).maybeSingle();
  return isAdminEmail(data?.email) ? session : null;
}
