import Link from "next/link";
import { notFound } from "next/navigation";
import { ReorderButton } from "@/components/ReorderButton";
import { Thumb } from "@/components/Thumb";
import { money, StatusBadge } from "@/components/ui";
import { requireBuyer } from "@/lib/buyer-auth";
import { skuLookup } from "@/lib/catalog";
import { findOrder } from "@/lib/orders";

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const buyer = await requireBuyer();
  const { id } = await params;
  // Scoped to this customer's business, so another company's order number finds nothing.
  const order = await findOrder(id, buyer.accountId);
  if (!order) notFound();
  const a = order.shipTo;
  const find = await skuLookup();
  const steps = [
    { label: "Order placed", note: order.date, done: true },
    { label: "Being prepared", note: "", done: order.status === "Printed" || order.status === "Shipped" },
    { label: "Shipped", note: order.shippedOn ?? "", done: order.status === "Shipped" },
  ];

  return (
    <div>
      <Link href="/account/orders" className="text-xs text-accent">‹ All orders</Link>
      <div className="mt-3 flex items-center gap-3">
        <h2 className="text-2xl font-bold">Order #{order.number}</h2>
        <StatusBadge status={order.status} />
      </div>
      <p className="mt-1 text-xs text-muted">
        Placed {order.date} · {order.term}{order.poNumber && ` · PO ${order.poNumber}`}
      </p>

      <div className="mt-4">
        <ReorderButton number={order.number} />
      </div>

      {order.status === "Cancelled" ? (
        <p className="mt-6 rounded-3xl bg-[#fde4e1] p-7 text-sm text-[#9b2c1f]">This order was cancelled. Contact us if that is a surprise.</p>
      ) : (
      <section aria-label="Tracking" className="mt-6 rounded-3xl bg-surface p-7">
        <p className="text-sm">Tracking ID <span className="font-mono font-semibold">{order.trackingId}</span></p>
        {order.carrierTracking && <p className="mt-1 text-sm">{order.carrier} tracking number <span className="font-mono">{order.carrierTracking}</span></p>}
        <ol className="mt-5 grid gap-3 sm:grid-cols-3">
          {steps.map((s) => (
            <li key={s.label} className={`border-t-4 pt-2 text-sm ${s.done ? "border-accent" : "border-hairline text-muted"}`}>
              {s.label}
              <span className="block text-[11px] text-muted">{s.note}<span className="sr-only">{s.done ? " done" : " not yet"}</span></span>
            </li>
          ))}
        </ol>
      </section>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_280px]">
        <div className="overflow-x-auto rounded-3xl border border-hairline">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface text-xs text-muted">
              <tr><th className="p-4">SKU</th><th className="p-4">Item</th><th className="p-4 text-right">Qty</th><th className="p-4 text-right">Price</th><th className="p-4 text-right">Line</th></tr>
            </thead>
            <tbody>
              {order.lines.map((l) => (
                <tr key={l.sku} className="border-t border-hairline">
                  <td className="p-4">{l.sku}</td>
                  <td className="p-4"><span className="flex items-center gap-3"><Thumb sku={l.sku} src={find(l.sku)?.product.images?.[0]} className="size-10" />{l.name}</span></td>
                  <td className="p-4 text-right">{l.qty}</td><td className="p-4 text-right">{money(l.price)}</td>
                  <td className="p-4 text-right">{money(l.qty * l.price)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-hairline font-semibold"><td colSpan={4} className="p-4 text-right">Total</td><td className="p-4 text-right">{money(order.total)}</td></tr>
            </tfoot>
          </table>
        </div>
        <aside className="h-fit rounded-3xl bg-surface p-7 text-sm">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">Ship to</h3>
          <p className="mt-2">{buyer.company}<br />{a.line1}<br />{a.city}, {a.state} {a.postalCode}</p>
          {order.notes && <p className="mt-4 text-xs">Notes: {order.notes}</p>}
          <p className="mt-4 text-[11px] text-muted">Prices on this page are the prices at the time you ordered.</p>
        </aside>
      </div>
    </div>
  );
}
