import Link from "next/link";
import { canAccess } from "@/lib/auth/access";
import { requireStaff } from "@/lib/auth/guard";
import { applications, buyerOrders, products } from "@/lib/mock";

export const metadata = { title: "Dashboard | KenCraft staff" };

export default async function AdminHome() {
  const session = await requireStaff();
  const cards = [
    { key: "accounts", label: "Applications to review", value: applications.filter((a) => a.status === "pending").length, href: "/admin/accounts" },
    { key: "orders", label: "Orders to print", value: buyerOrders.filter((o) => o.status !== "Printed").length, href: "/admin/orders" },
    { key: "catalog", label: "Published products", value: products.length, href: "/admin/catalog" },
  ] as const;
  // Each person only sees the cards for sections their role can open.
  const visible = cards.filter((c) => canAccess(session.role, c.key));

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight">Welcome back, {session.name.split(" ")[0]}.</h1>
      <p className="mt-1 text-sm text-muted">Here is what needs attention.</p>
      <ul className="mt-6 grid gap-4 md:grid-cols-3">
        {visible.map((c) => (
          <li key={c.label}>
            <Link href={c.href} className="block rounded-3xl bg-white p-7 hover:shadow-md">
              <p className="text-4xl font-bold">{c.value}</p>
              <p className="mt-1 text-xs text-muted">{c.label} ›</p>
            </Link>
          </li>
        ))}
      </ul>
      {visible.length === 0 && <p className="mt-6 text-sm text-muted">Nothing is assigned to your role yet.</p>}
    </div>
  );
}
