import Link from "next/link";
import { btnGhost, inputCls, money, StatusBadge } from "@/components/ui";
import { requireBuyer } from "@/lib/buyer-auth";
import { customerStatus, customerStatuses } from "@/lib/customer";
import { listOrders } from "@/lib/orders";

export const metadata = { title: "Order history | KenCraft" };

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  const buyer = await requireBuyer();
  const { q = "", status = "" } = await searchParams;
  const all = await listOrders(buyer.accountId);
  const needle = String(q).trim().toLowerCase().replace(/^#/, "");
  const orders = all.filter(
    (o) =>
      (!status || customerStatus(o.status) === status) &&
      (!needle ||
        [String(o.number), o.trackingId, o.poNumber, o.carrierTracking].some((v) =>
          // A short search is an order or PO number; it must not match inside every tracking ID.
          needle.length < 3 ? v?.toLowerCase() === needle : v?.toLowerCase().includes(needle),
        )),
  );

  if (all.length === 0) {
    return (
      <p className="rounded-3xl bg-surface p-10 text-center text-sm text-muted">
        No orders yet. <Link href="/catalog" className="text-accent">Browse the catalog ›</Link>
      </p>
    );
  }
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <form role="search" className="flex flex-wrap gap-2">
          <input name="q" defaultValue={q} aria-label="Search your orders" placeholder="Order, PO or tracking" className={`${inputCls} !w-60`} />
          <select name="status" defaultValue={status} aria-label="Status" className={`${inputCls} !w-44`}>
            <option value="">All statuses</option>
            {customerStatuses.map((s) => <option key={s}>{s}</option>)}
          </select>
          <button className={btnGhost}>Filter</button>
        </form>
        {/* A plain link: this is a file download, not a page. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/account/orders/export" className="text-xs text-accent">Download all as CSV</a>
      </div>
      {orders.length === 0 ? (
        <p className="mt-4 rounded-3xl bg-surface p-8 text-center text-sm text-muted">No orders match.</p>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-3xl border border-hairline">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface text-xs text-muted">
              <tr><th className="p-4">Order</th><th className="p-4">Status</th><th className="p-4">Date</th><th className="p-4 text-right">Total</th><th className="p-4">Tracking ID</th><th className="p-4">Terms</th></tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.number} className="border-t border-hairline">
                  <td className="p-4"><Link href={`/account/orders/${o.number}`} className="font-medium text-accent">#{o.number}</Link></td>
                  <td className="whitespace-nowrap p-4"><StatusBadge status={customerStatus(o.status)} /></td>
                  <td className="whitespace-nowrap p-4">{o.date}</td>
                  <td className="p-4 text-right">{money(o.total)}</td>
                  <td className="whitespace-nowrap p-4 font-mono text-xs">{o.trackingId}</td>
                  <td className="whitespace-nowrap p-4">{o.term}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
