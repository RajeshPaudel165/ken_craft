import Link from "next/link";
import { applications, buyerOrders, products } from "@/lib/mock";

export const metadata = { title: "Dashboard | KenCraft staff" };

export default function AdminHome() {
  const cards = [
    { label: "Applications to review", value: applications.filter((a) => a.status === "pending").length, href: "/admin/accounts" },
    { label: "Orders to print", value: buyerOrders.filter((o) => o.status !== "Printed").length, href: "/admin/orders" },
    { label: "Published products", value: products.length, href: "/admin/catalog" },
  ];
  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
      <ul className="mt-6 grid gap-4 md:grid-cols-3">
        {cards.map((c) => (
          <li key={c.label}>
            <Link href={c.href} className="block rounded-3xl bg-white p-7 hover:shadow-md">
              <p className="text-4xl font-bold">{c.value}</p>
              <p className="mt-1 text-xs text-muted">{c.label} ›</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
