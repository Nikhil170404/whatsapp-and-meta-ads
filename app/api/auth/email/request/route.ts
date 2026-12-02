import { NextResponse } from "next/server";
import { Resend } from "resend";
import { hashCode, newCode, normaliseEmail } from "@/lib/auth/email-code";
import { storeDb } from "@/lib/store/data";
import { shopperAllowed } from "@/lib/store/public-route";
import { fail } from "@/lib/store/route";

export async function POST(req: Request) {
  if (!(await shopperAllowed(req, "login-code"))) return fail("Too many attempts. Wait a minute.", 429);
  const email = normaliseEmail((await req.json().catch(() => null))?.email);
  if (!email) return fail("Enter a valid email address.");
  const key = process.env.RESEND_API_KEY, from = process.env.EMAIL_FROM;
  if ((!key || !from) && process.env.NODE_ENV === "production") return fail("Email sign-in is not switched on yet. Use Facebook.", 503);

  const code = newCode();
  const { data: saved, error } = await storeDb().rpc("save_login_code", { p_email: email, p_hash: hashCode(email, code) });
  if (error) return fail("Could not send a code. Try again.", 500);
  if (!saved) return fail("A code was sent recently. Wait a minute. After ten codes in a day, try again tomorrow.", 429);

  if (!key || !from) {
    console.log(`[dev] sign-in code for ${email}: ${code}`);
  } else {
    const sent = await new Resend(key).emails.send({ from: `ReplyKaro <${from}>`, to: email, subject: `${code} is your ReplyKaro code`, html: `<p>Your sign-in code is</p><p style="font-size:28px;font-weight:600;letter-spacing:4px">${code}</p><p>It works once, for 10 minutes. If you did not ask for it, ignore this email.</p>` });
    if (sent.error) return fail("The email could not be sent. Try again.", 502);
  }
  return NextResponse.json({ success: true });
}
