import Link from "next/link";
import { money, StatusBadge } from "@/components/ui";
import { buyerOrders, orderTotal } from "@/lib/mock";

export const metadata = { title: "Order history | KenCraft" };

export default function OrdersPage() {
  return (
    <div className="overflow-hidden rounded-3xl border border-hairline">
      <table className="w-full text-left text-sm">
        <thead className="bg-surface text-xs text-muted">
          <tr><th className="p-4">Order</th><th className="p-4">Date</th><th className="p-4">Terms</th><th className="p-4">Status</th><th className="p-4 text-right">Total</th></tr>
        </thead>
        <tbody>
          {buyerOrders.map((o) => (
            <tr key={o.id} className="border-t border-hairline">
              <td className="p-4"><Link href={`/account/orders/${o.id}`} className="font-medium text-accent">#{o.id}</Link></td>
              <td className="p-4">{o.date}</td>
              <td className="p-4">{o.terms}</td>
              <td className="p-4"><StatusBadge status={o.status} /></td>
              <td className="p-4 text-right">{money(orderTotal(o.lines))}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
