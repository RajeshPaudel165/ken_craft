import Link from "next/link";
import { AdminNav } from "@/components/AdminNav";

// Staff area. When auth lands: require a staff session with 2FA, and have each
// page check its own role (account, catalog, order, manager). Never rely on the nav.
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex min-h-screen bg-surface">
      <aside className="flex w-56 shrink-0 flex-col gap-6 bg-black p-5 text-white print:hidden">
        <Link href="/admin" className="text-sm font-bold tracking-[0.25em]">KENCRAFT <span className="text-[9px] font-normal tracking-normal text-white/50">staff</span></Link>
        <AdminNav />
        <div className="mt-auto space-y-2 text-xs">
          <Link href="/" className="block rounded-xl px-3 py-2 text-white/70 hover:bg-white/10">View site ↗</Link>
          <Link href="/admin/sign-in" className="block rounded-xl px-3 py-2 text-white/70 hover:bg-white/10">Sign out</Link>
          <p className="px-3 pt-2 text-[10px] text-white/40">Demo mode: sample data, no sign-in yet.</p>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-8 print:p-0">{children}</main>
    </div>
  );
}
