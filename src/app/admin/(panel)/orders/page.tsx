import { requireSection } from "@/lib/auth/guard";
import Link from "next/link";
import { money, StatusBadge } from "@/components/ui";
import { buyerOrders, demoBuyer, orderTotal } from "@/lib/mock";

export const metadata = { title: "Orders | KenCraft staff" };

export default async function AdminOrdersPage() {
  await requireSection("orders");
  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight">Orders</h1>
      <p className="mt-1 text-sm text-muted">Review and print submitted orders. Order staff and managers only.</p>
      <div className="mt-6 overflow-hidden rounded-3xl bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface text-xs text-muted">
            <tr><th className="p-4">Order</th><th className="p-4">Company</th><th className="p-4">Date</th><th className="p-4">Terms</th><th className="p-4">Status</th><th className="p-4 text-right">Total</th></tr>
          </thead>
          <tbody>
            {buyerOrders.map((o) => (
              <tr key={o.id} className="border-t border-hairline">
                <td className="p-4"><Link href={`/admin/orders/${o.id}`} className="font-medium text-accent">#{o.id}</Link></td>
                <td className="p-4">{demoBuyer.company}</td>
                <td className="p-4">{o.date}</td>
                <td className="p-4">{o.terms}</td>
                <td className="p-4"><StatusBadge status={o.status} /></td>
                <td className="p-4 text-right">{money(orderTotal(o.lines))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
