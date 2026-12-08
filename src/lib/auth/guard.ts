import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { canAccess, type SectionKey } from "./access";
import { SESSION_COOKIE, verifySession, type Session } from "./session";

// Called by every admin page and server action. proxy.ts also redirects early, but it
// is only a convenience: these checks are what actually protect each page.
export async function getStaff(): Promise<Session | null> {
  const jar = await cookies();
  return verifySession(jar.get(SESSION_COOKIE)?.value);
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
