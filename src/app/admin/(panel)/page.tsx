import Link from "next/link";
import { canAccess } from "@/lib/auth/access";
import { requireStaff } from "@/lib/auth/guard";
import { buyersAvailable, listApplications } from "@/lib/buyers";
import { getProducts } from "@/lib/catalog";
import { listMessages } from "@/lib/messages";
import { listOrders } from "@/lib/orders";
import { money } from "@/components/ui";

export const metadata = { title: "Dashboard | KenCraft staff" };

const days = (d: Date) => {
  const n = Math.floor((Date.now() - d.getTime()) / 86_400_000);
  return n === 0 ? "today" : `${n} day${n === 1 ? "" : "s"} ago`;
};

export default async function AdminHome() {
  const session = await requireStaff();
  const db = buyersAvailable();
  const may = (key: Parameters<typeof canAccess>[1]) => db && canAccess(session.role, key);

  // Everything waiting, oldest first. Each person only sees what their role can open.
  const [applications, orders, messages] = await Promise.all([
    may("accounts") ? listApplications() : [],
    may("orders") ? listOrders() : [],
    may("messages") ? listMessages().then((m) => m.open) : [],
  ]);
  const queues = [
    {
      key: "accounts" as const,
      title: "Applications to review",
      href: "/admin/accounts",
      rows: applications.filter((a) => a.status === "pending").reverse().map((a) => ({ id: a.id, href: `/admin/accounts/${a.id}`, label: a.company, note: days(a.submitted) })),
    },
    {
      key: "orders" as const,
      title: "Orders to ship",
      href: "/admin/orders",
      rows: orders.filter((o) => o.status !== "Shipped" && o.status !== "Cancelled").reverse().map((o) => ({ id: o.id, href: `/admin/orders/${o.number}`, label: `#${o.number} ${o.company}`, note: `${money(o.total)} · ${days(new Date(o.date))}` })),
    },
    {
      key: "messages" as const,
      title: "Messages to answer",
      href: "/admin/messages",
      rows: messages.map((m) => ({ id: m.id, href: "/admin/messages", label: m.kind === "reset" ? `Password reset: ${m.email}` : (m.name ?? m.email), note: days(m.createdAt) })),
    },
  ].filter((q) => canAccess(session.role, q.key));
  const productCount = canAccess(session.role, "catalog") ? (await getProducts()).length : null;

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight">Welcome back, {session.name.split(" ")[0]}.</h1>
      <p className="mt-1 text-sm text-muted">Here is what needs attention.</p>
      <div className="mt-6 grid items-start gap-4 lg:grid-cols-3">
        {queues.map((q) => (
          <section key={q.key} className="rounded-3xl bg-white p-7">
            <p className="text-4xl font-bold">{q.rows.length}</p>
            <h2 className="text-xs text-muted">{q.title}</h2>
            <ul className="mt-4 space-y-2 text-sm">
              {q.rows.slice(0, 5).map((r) => (
                <li key={r.id}>
                  <Link href={r.href} className="block rounded-xl bg-surface px-3 py-2 hover:bg-hairline">
                    <span className="block truncate font-medium">{r.label}</span>
                    <span className="text-[11px] text-muted">{r.note}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href={q.href} className="mt-3 inline-block text-xs text-accent">See all ›</Link>
          </section>
        ))}
      </div>
      {productCount !== null && (
        <p className="mt-4 text-sm text-muted">
          <Link href="/admin/catalog" className="text-accent">{productCount} products</Link> are visible to customers.
        </p>
      )}
      {queues.length === 0 && productCount === null && <p className="mt-6 text-sm text-muted">Nothing is assigned to your role yet.</p>}
    </div>
  );
}
