import Link from "next/link";
import { money, StatusBadge } from "@/components/ui";
import { requireApprovedBuyer } from "@/lib/auth/buyer";
import { getBuyerOrders } from "@/lib/data/orders";
import { termLabel } from "@/lib/products";

export const metadata = { title: "Order history | KenCraft" };

export default async function OrdersPage() {
  const { buyer } = await requireApprovedBuyer();
  const orders = await getBuyerOrders(buyer.accountId);
  if (orders.length === 0) return <p className="text-sm text-muted">No orders yet. <Link href="/catalog" className="text-accent">Browse the catalog ›</Link></p>;
  return (
    <div className="overflow-hidden rounded-3xl border border-hairline">
      <table className="w-full text-left text-sm">
        <thead className="bg-surface text-xs text-muted">
          <tr><th className="p-4">Order</th><th className="p-4">Date</th><th className="p-4">Terms</th><th className="p-4">Status</th><th className="p-4 text-right">Total</th></tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id} className="border-t border-hairline">
              <td className="p-4"><Link href={`/account/orders/${o.number}`} className="font-medium text-accent">#{o.number}</Link></td>
              <td className="p-4">{o.date}</td>
              <td className="p-4">{termLabel[o.terms]}</td>
              <td className="p-4"><StatusBadge status={o.status} /></td>
              <td className="p-4 text-right">{money(o.subtotal)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
