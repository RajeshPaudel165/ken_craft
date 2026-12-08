import Link from "next/link";
import { btnGhost, inputCls, money, StatusBadge } from "@/components/ui";
import { requireSection } from "@/lib/auth/guard";
import { listOrders, ordersWithSku } from "@/lib/orders";

export const metadata = { title: "Orders | KenCraft staff" };

const statuses = ["Submitted", "Printed", "Shipped", "Cancelled"];

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  await requireSection("orders");
  const { q = "", status = "" } = await searchParams;
  const needle = String(q).trim().toLowerCase().replace(/^#/, "");
  const all = await listOrders();
  // A short search is an order or PO number; it must not match inside every tracking ID.
  const long = needle.length >= 3;
  const bySku = long ? await ordersWithSku(needle) : new Set<string>();
  const orders = all.filter(
    (o) =>
      (!status || o.status === status) &&
      (!needle ||
        bySku.has(o.id) ||
        [String(o.number), o.company, o.contact, o.trackingId, o.carrierTracking, o.poNumber, o.email].some((v) =>
          long ? v?.toLowerCase().includes(needle) : v?.toLowerCase() === needle,
        )),
  );
  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight">Orders</h1>
      <p className="mt-1 text-sm text-muted">Review, print and ship submitted orders. Order staff and managers only.</p>
      <form role="search" className="mt-5 flex flex-wrap gap-2">
        <input name="q" defaultValue={q} aria-label="Search orders" placeholder="Order, company, SKU, PO or tracking" className={`${inputCls} !w-80`} />
        <select name="status" defaultValue={status} aria-label="Status" className={`${inputCls} !w-40`}>
          <option value="">All statuses</option>
          {statuses.map((s) => <option key={s}>{s}</option>)}
        </select>
        <button className={btnGhost}>Filter</button>
      </form>
      {orders.length === 0 ? (
        <p className="mt-4 rounded-3xl bg-white p-6 text-sm text-muted">{all.length ? "No orders match." : "No orders yet."}</p>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-3xl bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface text-xs text-muted">
              <tr><th className="p-4">Order</th><th className="p-4">Tracking ID</th><th className="p-4">Company</th><th className="p-4">Date</th><th className="p-4">Terms</th><th className="p-4">Status</th><th className="p-4 text-right">Total</th></tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.number} className="border-t border-hairline">
                  <td className="p-4"><Link href={`/admin/orders/${o.number}`} className="font-medium text-accent">#{o.number}</Link></td>
                  <td className="p-4 font-mono text-xs">{o.trackingId}</td>
                  <td className="p-4">{o.company}</td>
                  <td className="p-4">{o.date}</td>
                  <td className="p-4">{o.term}</td>
                  <td className="p-4"><StatusBadge status={o.status} /></td>
                  <td className="p-4 text-right">{money(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
