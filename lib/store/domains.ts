/** Attaches a shop's own domain to this Vercel project, which also issues its HTTPS certificate. */
const config = () => {
  const token = process.env.VERCEL_API_TOKEN, project = process.env.VERCEL_PROJECT_ID, team = process.env.VERCEL_TEAM_ID;
  return token && project ? { token, project, query: team ? `?teamId=${encodeURIComponent(team)}` : "" } : null;
};

export const domainsConfigured = () => config() !== null;

async function call(path: (project: string) => string, init: RequestInit = {}) {
  const c = config();
  if (!c) throw new Error("Own domains are not switched on for this server yet.");
  const res = await fetch(`https://api.vercel.com${path(c.project)}${c.query}`, { ...init, headers: { Authorization: `Bearer ${c.token}`, "Content-Type": "application/json" } });
  const body: any = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, body };
}

export async function addDomain(domain: string) {
  const r = await call((p) => `/v10/projects/${p}/domains`, { method: "POST", body: JSON.stringify({ name: domain }) });
  if (!r.ok) throw new Error(r.body?.error?.message ?? "The domain could not be added.");
}

export interface DnsRecord { type: string; name: string; value: string }

export async function domainStatus(domain: string): Promise<{ verified: boolean; records: DnsRecord[] }> {
  const d = encodeURIComponent(domain);
  let info = await call((p) => `/v9/projects/${p}/domains/${d}`);
  if (!info.ok) throw new Error(info.body?.error?.message ?? "The domain was not found.");
  if (!info.body.verified) {
    const v = await call((p) => `/v9/projects/${p}/domains/${d}/verify`, { method: "POST" });
    if (v.ok) info = v;
  }
  const dns = await call(() => `/v6/domains/${d}/config`);
  const apex = domain.split(".").length === 2;
  const records: DnsRecord[] = (info.body.verification ?? []).map((v: any) => ({ type: v.type, name: v.domain, value: v.value }));
  const pointed = dns.ok && dns.body.misconfigured === false;
  if (!pointed) records.push(apex ? { type: "A", name: "@", value: "76.76.21.21" } : { type: "CNAME", name: domain.split(".")[0], value: "cname.vercel-dns.com" });
  return { verified: !!info.body.verified && pointed, records };
}

export async function removeDomain(domain: string) {
  const r = await call((p) => `/v9/projects/${p}/domains/${encodeURIComponent(domain)}`, { method: "DELETE" });
  if (!r.ok && r.status !== 404) throw new Error(r.body?.error?.message ?? "The domain could not be removed.");
}
