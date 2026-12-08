// The staff area lives on its own address. Set ADMIN_HOST (for example
// admin.kencraft925.com) to pin it; without it, any host starting "admin." counts,
// so http://admin.localhost:3000 works in development.
// This only separates the two sites. Sign-in and role checks are what protect the data.

export function isAdminHost(host: string | null): boolean {
  if (!host) return false;
  const configured = process.env.ADMIN_HOST?.trim().toLowerCase();
  const actual = host.toLowerCase();
  if (!configured) return actual.startsWith("admin.");
  // ADMIN_HOST may be written with or without a port.
  return actual === configured || actual.split(":")[0] === configured;
}

// The public site that goes with an admin address. SITE_URL overrides the guess.
export function publicSiteUrl(host: string | null, protocol: string | null): string {
  if (process.env.SITE_URL) return process.env.SITE_URL;
  return host ? `${protocol ?? "http"}://${host.replace(/^admin[.]/i, "")}/` : "/";
}
