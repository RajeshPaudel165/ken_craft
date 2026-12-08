import Link from "next/link";
import { notFound } from "next/navigation";
import { cancelMyOrderAction, orderQuestionAction } from "@/app/(shop)/actions";
import { ActionForm } from "@/components/ActionForm";
import { PrintCopyButton } from "@/components/PrintCopyButton";
import { ReorderButton } from "@/components/ReorderButton";
import { Thumb } from "@/components/Thumb";
import { btnGhost, inputCls, money, StatusBadge } from "@/components/ui";
import { requireBuyer } from "@/lib/buyer-auth";
import { skuLookup } from "@/lib/catalog";
import { canCancel, customerStatus, trackingUrl } from "@/lib/customer";
import { findOrder } from "@/lib/orders";

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const buyer = await requireBuyer();
  const { id } = await params;
  // Scoped to this customer's business, so another company's order number finds nothing.
  const order = await findOrder(id, buyer.accountId);
  if (!order) notFound();
  const a = order.shipTo;
  const find = await skuLookup();
  const shown = customerStatus(order.status);
  const courier = trackingUrl(order.carrier, order.carrierTracking);
  const steps = [
    { label: "Order placed", note: order.date, done: true },
    { label: "Being prepared", note: "", done: shown === "Being prepared" || shown === "Shipped" },
    { label: "Shipped", note: order.shippedOn ?? "", done: order.status === "Shipped" },
  ];

  return (
    <div>
      <Link href="/account/orders" className="text-xs text-accent print:hidden">‹ All orders</Link>
      <div className="mt-3 flex items-center gap-3">
        <h2 className="text-2xl font-bold">Order #{order.number}</h2>
        <StatusBadge status={shown} />
      </div>
      <p className="mt-1 text-xs text-muted">
        Placed {order.date} · {order.term}{order.poNumber && ` · PO ${order.poNumber}`}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-3 print:hidden">
        <ReorderButton number={order.number} />
        <PrintCopyButton />
        {order.status !== "Cancelled" && <Link href={`/account/orders/${order.number}/invoice`} className="text-xs text-accent">Invoice</Link>}
      </div>

      {order.staffNote && (
        <section className="mt-6 rounded-3xl bg-[#fff4d6] p-7 text-sm text-[#7a5a00]">
          <h3 className="font-semibold">Message from KenCraft</h3>
          <p className="mt-1 whitespace-pre-line">{order.staffNote}</p>
        </section>
      )}

      {order.status === "Cancelled" ? (
        <p className="mt-6 rounded-3xl bg-[#fde4e1] p-7 text-sm text-[#9b2c1f]">This order was cancelled. Contact us if that is a surprise.</p>
      ) : (
      <section aria-label="Tracking" className="mt-6 rounded-3xl bg-surface p-7">
        <p className="text-sm">Tracking ID <span className="font-mono font-semibold">{order.trackingId}</span></p>
        {order.carrierTracking && (
          <p className="mt-1 text-sm">
            {order.carrier} tracking number <span className="font-mono">{order.carrierTracking}</span>
            {courier && (
              <a href={courier} target="_blank" rel="noreferrer" className="ml-3 text-accent print:hidden">Track with {order.carrier} ↗</a>
            )}
          </p>
        )}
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

      <section className="mt-6 grid items-start gap-4 md:grid-cols-2 print:hidden">
        <details className="rounded-3xl border border-hairline p-7 text-sm">
          <summary className="cursor-pointer font-semibold">Ask about this order</summary>
          <ActionForm action={orderQuestionAction} submit="Send" className="mt-4 space-y-3" buttonClass={btnGhost} replaceOnSuccess>
            <input type="hidden" name="number" value={order.number} />
            <textarea name="message" required rows={4} maxLength={2000} aria-label="Your question" placeholder="A change, a delay, a problem with an item…" className={inputCls} />
          </ActionForm>
        </details>
        {canCancel(order.status) ? (
          <details className="rounded-3xl border border-hairline p-7 text-sm">
            <summary className="cursor-pointer font-semibold text-[#9b2c1f]">Cancel this order</summary>
            <p className="mt-3 text-xs text-muted">You can cancel until we start preparing it.</p>
            <form action={cancelMyOrderAction} className="mt-3 space-y-3">
              <input type="hidden" name="number" value={order.number} />
              <label className="flex items-center gap-2 text-xs">
                <input type="checkbox" name="sure" required className="size-4" /> Yes, cancel order #{order.number}. This cannot be undone.
              </label>
              <button className="rounded-full bg-[#9b2c1f] px-5 py-2 text-xs font-medium text-white">Cancel order</button>
            </form>
          </details>
        ) : (
          shown === "Being prepared" && (
            <p className="rounded-3xl bg-surface p-7 text-xs text-muted">
              This order is already being prepared, so it cannot be cancelled online. Send us a message or call, and we will do our best.
            </p>
          )
        )}
      </section>
    </div>
  );
}
