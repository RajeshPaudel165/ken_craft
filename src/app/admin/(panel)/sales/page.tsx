import Link from "next/link";
import { money } from "@/components/ui";
import { requireSection } from "@/lib/auth/guard";
import { buyersAvailable, listApplications } from "@/lib/buyers";
import { listOrders, soldSince } from "@/lib/orders";
import { bestSellers, monthTotals, quietCustomers } from "@/lib/sales";

export const metadata = { title: "Sales | KenCraft staff" };

export default async function SalesPage() {
  await requireSection("sales");
  if (!buyersAvailable()) return <p className="text-sm text-muted">Sales figures need a database (set DATABASE_URL).</p>;
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const [orders, lines, accounts] = await Promise.all([listOrders(), soldSince(new Date(now.getTime() - 90 * 86_400_000)), listApplications()]);
  const { thisMonth, lastMonth } = monthTotals(orders, today);
  const top = bestSellers(lines);
  const quiet = quietCustomers(accounts.filter((a) => a.status === "approved"), orders, today);
  const box = "rounded-3xl bg-white p-7";

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight">Sales</h1>
      <p className="mt-1 text-sm text-muted">Item totals, leaving out cancelled orders. Managers only.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {([["This month", thisMonth], ["Last month", lastMonth]] as const).map(([label, m]) => (
          <section key={label} className={box}>
            <h2 className="text-xs text-muted">{label}</h2>
            <p className="mt-1 text-4xl font-bold">{money(m.total)}</p>
            <p className="text-xs text-muted">{m.count} {m.count === 1 ? "order" : "orders"}</p>
          </section>
        ))}
      </div>
      <div className="mt-4 grid items-start gap-4 lg:grid-cols-[1.4fr_1fr]">
        <section className={`${box} overflow-x-auto`}>
          <h2 className="text-sm font-semibold">Best sellers, last 90 days</h2>
          {top.length === 0 ? (
            <p className="mt-3 text-sm text-muted">No sales yet.</p>
          ) : (
            <table className="mt-3 w-full text-left text-sm">
              <thead className="text-xs text-muted"><tr><th className="py-2">SKU</th><th>Item</th><th className="text-right">Pieces</th><th className="text-right">Value</th></tr></thead>
              <tbody>
                {top.map((r) => (
                  <tr key={r.sku} className="border-t border-hairline">
                    <td className="py-2 pr-3 font-medium">{r.sku}</td><td>{r.name}</td><td className="text-right">{r.qty}</td><td className="text-right">{money(r.value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
        <section className={box}>
          <h2 className="text-sm font-semibold">Customers to follow up</h2>
          <p className="text-xs text-muted">Approved, with no order in 60 days.</p>
          {quiet.length === 0 ? (
            <p className="mt-3 text-sm text-muted">Everyone has ordered recently.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {quiet.slice(0, 20).map((c) => (
                <li key={c.id} className="flex justify-between gap-3">
                  <Link href={`/admin/accounts/${c.id}`} className="truncate text-accent">{c.company}</Link>
                  <span className="shrink-0 text-xs text-muted">{c.last ? `last ${c.last}` : "never ordered"}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
