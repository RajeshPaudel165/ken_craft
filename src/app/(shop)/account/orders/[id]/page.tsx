import Link from "next/link";
import { notFound } from "next/navigation";
import { Thumb } from "@/components/Thumb";
import { money, StatusBadge } from "@/components/ui";
import { requireApprovedBuyer } from "@/lib/auth/buyer";
import { getThumbs } from "@/lib/data/catalog";
import { getBuyerOrder } from "@/lib/data/orders";
import { termLabel } from "@/lib/products";

export default async function OrderDetailPage({ params }: PageProps<"/account/orders/[id]">) {
  const { buyer } = await requireApprovedBuyer();
  const n = Number((await params).id);
  // Scoped to the signed-in buyer's company: another company's order number is a 404.
  const order = Number.isSafeInteger(n) && n > 0 ? await getBuyerOrder(buyer.accountId, n) : undefined;
  if (!order) notFound();
  const thumbs = await getThumbs();
  const a = order.shipTo;

  return (
    <div>
      <Link href="/account/orders" className="text-xs text-accent">‹ All orders</Link>
      <div className="mt-3 flex items-center gap-3">
        <h2 className="text-2xl font-bold">Order #{order.number}</h2>
        <StatusBadge status={order.status} />
      </div>
      <p className="mt-1 text-xs text-muted">Placed {order.date} · {termLabel[order.terms]}{order.poNumber ? ` · PO ${order.poNumber}` : ""}</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_280px]">
        <div className="overflow-hidden rounded-3xl border border-hairline">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface text-xs text-muted">
              <tr><th className="p-4">SKU</th><th className="p-4">Item</th><th className="p-4 text-right">Qty</th><th className="p-4 text-right">Price</th><th className="p-4 text-right">Line</th></tr>
            </thead>
            <tbody>
              {order.lines.map((l) => (
                <tr key={l.sku} className="border-t border-hairline">
                  <td className="p-4">{l.sku}</td>
                  <td className="p-4"><span className="flex items-center gap-3"><Thumb sku={l.sku} {...thumbs[l.sku]} className="size-10" />{l.name}</span></td>
                  <td className="p-4 text-right">{l.qty}</td><td className="p-4 text-right">{money(l.price)}</td>
                  <td className="p-4 text-right">{money(l.qty * l.price)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-hairline font-semibold"><td colSpan={4} className="p-4 text-right">Total</td><td className="p-4 text-right">{money(order.subtotal)}</td></tr>
            </tfoot>
          </table>
        </div>
        <aside className="h-fit rounded-3xl bg-surface p-7 text-sm">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">Ship to</h3>
          <p className="mt-2">{buyer.company}<br />{a.line1}{a.line2 ? <>, {a.line2}</> : null}<br />{a.city}, {a.state} {a.postalCode}</p>
          <p className="mt-4 text-[11px] text-muted">Prices on this page are the prices at the time you ordered.</p>
        </aside>
      </div>
    </div>
  );
}
