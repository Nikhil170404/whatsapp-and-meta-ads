/** Sign in with a six-digit code sent by email. Codes are stored only as a keyed hash. */
import { createHmac, randomInt } from "node:crypto";

export const newCode = () => String(randomInt(0, 1_000_000)).padStart(6, "0");

export const normaliseEmail = (v: unknown) => {
  const e = String(v ?? "").trim().toLowerCase();
  return e.length <= 160 && /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[a-z]{2,}$/.test(e) ? e : null;
};

export function hashCode(email: string, code: string): string {
  const secret = process.env.SESSION_SECRET;
  if ((!secret || secret.length < 32) && process.env.NODE_ENV === "production") throw new Error("SESSION_SECRET is not set.");
  return createHmac("sha256", secret || "local-development-only").update(`${email}:${code}`).digest("hex");
}

/**
 * Email accounts live beside Facebook accounts and are never merged with them automatically.
 * They are looked up by users.login_email, because connecting WhatsApp rewrites this id.
 */
export const emailAccountId = (email: string) => `email:${email}`;
