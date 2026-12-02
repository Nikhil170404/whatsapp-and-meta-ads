import { NextResponse } from "next/server";
import { userPlan } from "@/lib/store/data";
import { addDomain, domainStatus, domainsConfigured, removeDomain } from "@/lib/store/domains";
import { normaliseDomain } from "@/lib/store/hosts";
import { storeLimits } from "@/lib/store/limits";
import { fail, withStore } from "@/lib/store/route";

const message = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong.");

export const GET = () =>
  withStore(async (store, db) => {
    if (!store.custom_domain) return NextResponse.json({ domain: null });
    try {
      const status = await domainStatus(store.custom_domain);
      if (status.verified !== store.domain_verified) await db.from("stores").update({ domain_verified: status.verified }).eq("id", store.id);
      return NextResponse.json({ domain: store.custom_domain, ...status });
    } catch (e) {
      return fail(message(e), 502);
    }
  });

export const POST = (req: Request) =>
  withStore(async (store, db, userId) => {
    if (!storeLimits(await userPlan(userId)).customDomain) return fail("Your own domain is part of the paid plans.", 403);
    if (!domainsConfigured()) return fail("Own domains are not switched on for this server yet.", 503);
    if (store.custom_domain) return fail("Remove the current domain first.", 409);
    const domain = normaliseDomain((await req.json().catch(() => null))?.domain)?.replace(/^www\./, "");
    if (!domain) return fail("Enter a domain like myshop.com");
    // Claim it in our database first, so one shop can never take another's domain.
    const { error } = await db.from("stores").update({ custom_domain: domain, domain_verified: false }).eq("id", store.id);
    if (error) return fail(error.code === "23505" ? "That domain is already connected to a shop." : error.message, 409);
    try {
      await addDomain(domain);
    } catch (e) {
      await db.from("stores").update({ custom_domain: null }).eq("id", store.id);
      return fail(message(e), 502);
    }
    return NextResponse.json({ domain }, { status: 201 });
  });

export const DELETE = () =>
  withStore(async (store, db) => {
    if (!store.custom_domain) return NextResponse.json({ success: true });
    try {
      await removeDomain(store.custom_domain);
    } catch (e) {
      return fail(message(e), 502);
    }
    await db.from("stores").update({ custom_domain: null, domain_verified: false }).eq("id", store.id);
    return NextResponse.json({ success: true });
  });
