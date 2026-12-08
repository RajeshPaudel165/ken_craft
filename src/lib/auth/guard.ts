import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { canAccess, type SectionKey } from "./access";
import { isAdminHost } from "./host";
import { SESSION_COOKIE, verifySession, type Session } from "./session";
import { findAccount } from "./staff";

// Called by every admin page and server action. proxy.ts also redirects early, but it
// is only a convenience: these checks are what actually protect each page.
export async function getStaff(): Promise<Session | null> {
  if (!isAdminHost((await headers()).get("host"))) return null;
  const jar = await cookies();
  const session = await verifySession(jar.get(SESSION_COOKIE)?.value);
  if (!session) return null;
  // Looked up each time, so removing someone ends their session straight away.
  const account = await findAccount(session.email);
  return account ? { ...account, exp: session.exp } : null;
}

export async function requireStaff(): Promise<Session> {
  const session = await getStaff();
  if (!session) redirect("/admin/sign-in");
  return session;
}

export async function requireSection(key: SectionKey): Promise<Session> {
  const session = await requireStaff();
  if (!canAccess(session.role, key)) redirect("/admin/forbidden");
  return session;
}
