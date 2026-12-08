import { dueDate } from "@/lib/customer";
import type { findOrder } from "@/lib/orders";
import { company } from "@/lib/site";
import { money } from "./ui";

type Order = NonNullable<Awaited<ReturnType<typeof findOrder>>>;

// A printable invoice, or a packing slip (the same without prices) to go in the box.
export function OrderDocument({ order: o, kind }: { order: Order; kind: "invoice" | "packing" }) {
  const priced = kind === "invoice";
  // Until it ships, the amounts can still change.
  const title = !priced ? "Packing slip" : o.shippedOn ? "Invoice" : "Pro forma invoice";
  const a = o.shipTo;
  const label = "text-xs font-semibold uppercase tracking-wide text-muted";
  return (
    <article className="mt-4 rounded-3xl border border-hairline bg-white p-8 text-sm print:mt-0 print:border-0 print:p-0">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-hairline pb-6">
        <div>
          <p className="font-bold tracking-[0.25em]">KENCRAFT</p>
          <p className="mt-1 text-[11px] text-muted">
            {company.legalName}<br />{company.address[0]}, {company.address[1]}<br />{company.phone} · {company.email}
          </p>
        </div>
        <div className="text-right">
          <h2 className="text-2xl font-bold">{title}</h2>
          <p className="text-xs text-muted">Order #{o.number} · {o.date}</p>
          {o.poNumber && <p className="text-xs text-muted">PO {o.poNumber}</p>}
          {priced && <p className="mt-1 text-xs">Terms {o.term} · Due {dueDate(o.term, o.shippedOn)}</p>}
          {o.shippedOn && <p className="text-xs">Shipped {o.shippedOn} · {o.carrier} {o.carrierTracking}</p>}
        </div>
      </header>

      <section className="grid grid-cols-2 gap-6 py-6">
        {priced && (
          <div>
            <h3 className={label}>Bill to</h3>
            <p className="mt-1 break-words">{o.company}<br />{o.contact}<br />{o.email}</p>
          </div>
        )}
        <div>
          <h3 className={label}>Ship to</h3>
          <p className="mt-1">{o.company}<br />{a.line1}<br />{a.city}, {a.state} {a.postalCode}</p>
        </div>
      </section>

      <table className="w-full text-left">
        <thead className="border-y border-hairline text-xs text-muted">
          <tr>
            <th className="py-2">SKU</th><th>Item</th><th className="text-right">Qty</th>
            {priced ? <><th className="text-right">Price</th><th className="text-right">Line</th></> : <th className="text-right">Packed</th>}
          </tr>
        </thead>
        <tbody>
          {o.lines.map((l) => (
            <tr key={l.id} className="border-b border-hairline">
              <td className="py-3 pr-3">{l.sku}</td><td>{l.name}</td><td className="text-right">{l.qty}</td>
              {priced ? <><td className="text-right">{money(l.price)}</td><td className="text-right">{money(l.qty * l.price)}</td></> : <td className="text-right">☐</td>}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="font-semibold">
            <td colSpan={2} className="pt-4 text-right">{priced ? "" : "Total pieces"}</td>
            {priced ? (
              <><td colSpan={2} className="pt-4 text-right">Items total</td><td className="pt-4 text-right">{money(o.total)}</td></>
            ) : (
              <td className="pt-4 text-right">{o.lines.reduce((n, l) => n + l.qty, 0)}</td>
            )}
          </tr>
        </tfoot>
      </table>
      {priced && <p className="mt-4 text-[11px] text-muted">Shipping and tax are not included in this total.</p>}
    </article>
  );
}
