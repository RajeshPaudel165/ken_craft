import Link from "next/link";
import { headers } from "next/headers";
import { Suspense } from "react";
import { signOutAction } from "@/app/admin/actions";
import { AdminMobileMenu, AdminNav } from "@/components/AdminNav";
import { adminSections, canAccess, roleLabel, type SectionKey } from "@/lib/auth/access";
import { requireStaff } from "@/lib/auth/guard";
import { publicSiteUrl } from "@/lib/auth/host";
import { staffStore } from "@/lib/auth/store";
import { pendingApplications } from "@/lib/buyers";
import { openMessageCount } from "@/lib/messages";
import { listOrders } from "@/lib/orders";

// Staff area. The shell requires a signed-in staff session and only shows the sections
// the person's role may open. Each page also checks its own section (requireSection).
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<div className="grid min-h-screen place-items-center bg-surface text-sm text-muted">Loading…</div>}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}

async function AdminShell({ children }: { children: React.ReactNode }) {
  const session = await requireStaff();
  const h = await headers();
  const siteUrl = publicSiteUrl(h.get("host"), h.get("x-forwarded-proto"));
  const applications = ["manager", "account"].includes(session.role) ? await pendingApplications() : 0;
  // Managers see how many staff sign-ups are waiting.
  const waiting =
    session.role === "manager" ? (await (await staffStore()).list()).filter((r) => r.status === "pending").length : 0;
  const newOrders = canAccess(session.role, "orders") && process.env.DATABASE_URL ? (await listOrders()).filter((o) => o.status === "Submitted").length : 0;
  const messages = canAccess(session.role, "messages") ? await openMessageCount() : 0;
  const badges: Partial<Record<SectionKey, number>> = { staff: waiting, accounts: applications, orders: newOrders, messages };
  const items = adminSections
    .filter((s) => (s.roles as readonly string[]).includes(session.role))
    .map((s) => ({ label: s.label, href: s.href, children: "children" in s ? [...s.children] : undefined, badge: badges[s.key] ?? 0 }));

  return (
    <div className="min-h-screen bg-surface md:flex">
      <header className="sticky top-0 z-30 flex items-center justify-between bg-black px-4 py-3 text-white md:hidden print:hidden">
        <Link href="/admin" className="text-sm font-bold tracking-[0.25em]">
          KENCRAFT <span className="text-[9px] font-normal tracking-normal text-white/50">staff</span>
        </Link>
        <AdminMobileMenu items={items} name={session.name} role={roleLabel[session.role]} siteUrl={siteUrl} />
      </header>

      <aside className="hidden w-60 shrink-0 flex-col gap-6 bg-black p-5 text-white md:sticky md:top-0 md:flex md:h-screen print:hidden">
        <Link href="/admin" className="text-sm font-bold tracking-[0.25em]">
          KENCRAFT <span className="text-[9px] font-normal tracking-normal text-white/50">staff</span>
        </Link>

        <div className="rounded-2xl bg-white/10 p-3">
          <p className="truncate text-sm font-medium">{session.name}</p>
          <p className="truncate text-[11px] text-white/60">{session.email}</p>
          <span className="mt-2 inline-block rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] uppercase tracking-wide">
            {roleLabel[session.role]}
          </span>
        </div>

        <AdminNav items={items} />

        <div className="mt-auto space-y-1 text-xs">
          <a href={siteUrl} className="block rounded-xl px-3 py-2 text-white/70 hover:bg-white/10">
            View site ↗
          </a>
          <form action={signOutAction}>
            <button className="block w-full rounded-xl px-3 py-2 text-left text-white/70 hover:bg-white/10">Sign out</button>
          </form>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-5 md:p-8 print:p-0">{children}</main>
    </div>
  );
}
