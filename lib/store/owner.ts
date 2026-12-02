import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { getOwnStore } from "./data";

/** For dashboard pages that need a shop. */
export async function requireStore() {
  const session = await getSession();
  if (!session) redirect("/signin");
  const store = await getOwnStore(session.id);
  if (!store) redirect("/wa/store");
  return { session, store };
}
