import Link from "next/link";
import { notFound } from "next/navigation";
import { cancelOrderAction, markShippedAction } from "@/app/admin/(panel)/orders/actions";
import { PrintButton } from "@/components/PrintButton";
import { btnDark, inputCls, money, StatusBadge } from "@/components/ui";
import { requireSection } from "@/lib/auth/guard";
import { findOrder } from "@/lib/orders";

export default async function AdminOrderPage({ params }: { params: Promise<{ id: string }> }) {
  await requireSection("orders");
  const { id } = await params;
  const o = await findOrder(id);
  if (!o) notFound();
  const a = o.shipTo;
  const mail = !!(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);

  return (
    <div className="max-w-3xl print:max-w-none">
      <div className="flex items-center justify-between print:hidden">
        <Link href="/admin/orders" className="text-xs text-accent">‹ All orders</Link>
        <PrintButton number={o.number} />
      </div>

      <article className="mt-4 rounded-3xl bg-white p-10 print:mt-0 print:rounded-none print:p-0">
        <header className="flex items-start justify-between border-b border-hairline pb-6">
          <div>
            <p className="text-sm font-bold tracking-[0.25em]">KENCRAFT</p>
            <p className="mt-1 text-[11px] text-muted">303 Fifth Ave., Suite 2006, New York, NY 10016</p>
          </div>
          <div className="text-right">
            <h1 className="text-2xl font-bold">Order #{o.number}</h1>
            <p className="text-xs text-muted">{o.date} · {o.term}{o.poNumber && ` · PO ${o.poNumber}`}</p>
            <p className="font-mono text-xs">{o.trackingId}</p>
            <p className="mt-1 print:hidden"><StatusBadge status={o.status} /></p>
          </div>
        </header>

        <section className="grid grid-cols-2 gap-6 py-6 text-sm">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wide text-muted">Bill to</h2>
            <p className="mt-1">{o.company}<br />{o.contact}<br />{o.email}</p>
          </div>
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wide text-muted">Ship to</h2>
            <p className="mt-1">{o.company}<br />{a.line1}<br />{a.city}, {a.state} {a.postalCode}</p>
          </div>
        </section>

        <table className="w-full text-left text-sm">
          <thead className="border-y border-hairline text-xs text-muted">
            <tr><th className="py-2">SKU</th><th>Item</th><th className="text-right">Qty</th><th className="text-right">Price</th><th className="text-right">Line</th></tr>
          </thead>
          <tbody>
            {o.lines.map((l) => (
              <tr key={l.sku} className="border-b border-hairline">
                <td className="py-3">{l.sku}</td><td>{l.name}</td>
                <td className="text-right">{l.qty}</td><td className="text-right">{money(l.price)}</td>
                <td className="text-right">{money(l.qty * l.price)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="font-semibold"><td colSpan={4} className="pt-4 text-right">Total</td><td className="pt-4 text-right">{money(o.total)}</td></tr>
          </tfoot>
        </table>
        {o.notes && <p className="mt-6 text-sm">Notes: {o.notes}</p>}
      </article>

      {o.status === "Cancelled" ? (
        <p className="mt-4 rounded-3xl bg-[#fde4e1] p-7 text-sm text-[#9b2c1f] print:hidden">This order is cancelled.</p>
      ) : (
        <section className="mt-4 rounded-3xl bg-white p-7 text-sm print:hidden">
          <h2 className="font-semibold">Shipping</h2>
          {o.shippedOn && <p className="mt-2">Shipped {o.shippedOn} with {o.carrier}, tracking number <span className="font-mono">{o.carrierTracking}</span>.</p>}
          <p className="mt-1 text-xs text-muted">
            {o.shippedOn ? "Wrong courier or number? Correct it here." : "Enter the courier's tracking number once the parcel is handed over."}
            {mail ? " The customer is emailed." : " The customer sees it on their order page."}
          </p>
          <form key={o.carrierTracking} action={markShippedAction} className="mt-4 flex flex-wrap gap-3">
            <input type="hidden" name="number" value={o.number} />
            <select name="carrier" required aria-label="Courier" defaultValue={o.carrier ?? "UPS"} className={`${inputCls} !w-36`}>
              {["UPS", "USPS", "FedEx", "DHL", "Other"].map((c) => <option key={c}>{c}</option>)}
            </select>
            <input name="tracking" required minLength={4} maxLength={60} defaultValue={o.carrierTracking ?? ""} aria-label="Courier tracking number" placeholder="Courier tracking number" className={`${inputCls} !w-64`} />
            <button className={btnDark}>{o.shippedOn ? "Update tracking" : "Mark shipped"}</button>
          </form>
          {!o.shippedOn && (
            <details className="mt-5">
              <summary className="cursor-pointer text-xs text-[#9b2c1f]">Cancel this order</summary>
              <form action={cancelOrderAction} className="mt-3 flex flex-wrap items-center gap-4">
                <input type="hidden" name="number" value={o.number} />
                <label className="flex items-center gap-2 text-xs">
                  <input type="checkbox" name="sure" required className="size-4" /> Yes, cancel order #{o.number}. This cannot be undone.
                </label>
                <button className="rounded-full bg-[#9b2c1f] px-5 py-2 text-xs font-medium text-white">Cancel order</button>
              </form>
            </details>
          )}
        </section>
      )}
    </div>
  );
}
