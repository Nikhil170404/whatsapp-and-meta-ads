import { NextResponse } from "next/server";
import { emailAccountId, hashCode, normaliseEmail } from "@/lib/auth/email-code";
import { createSession, setSessionCookie } from "@/lib/auth/session";
import { storeDb } from "@/lib/store/data";
import { shopperAllowed } from "@/lib/store/public-route";
import { fail } from "@/lib/store/route";

export async function POST(req: Request) {
  if (!(await shopperAllowed(req, "login-verify"))) return fail("Too many attempts. Wait a minute.", 429);
  const body = await req.json().catch(() => null);
  const email = normaliseEmail(body?.email);
  const code = String(body?.code ?? "").trim();
  if (!email || !/^\d{6}$/.test(code)) return fail("Enter the 6-digit code.");

  const db = storeDb();
  const { data: ok, error } = await db.rpc("use_login_code", { p_email: email, p_hash: hashCode(email, code) });
  if (error) return fail("Could not check the code. Try again.", 500);
  if (!ok) return fail("That code is wrong or has expired.", 401);

  const id = emailAccountId(email);
  let { data: user } = await db.from("users").select("*").eq("login_email", email).maybeSingle();
  if (!user) {
    const made = await db.from("users").insert({ facebook_user_id: id, login_email: email, email, display_name: email.split("@")[0] }).select("*").single();
    if (made.error) return fail("Your account could not be created.", 500);
    user = made.data;
  }
  await setSessionCookie(await createSession(user));
  return NextResponse.json({ success: true });
}
