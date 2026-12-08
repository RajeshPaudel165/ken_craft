import { requireSection } from "@/lib/auth/guard";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/PrintButton";
import { money, StatusBadge } from "@/components/ui";
import { buyerOrders, demoBuyer, orderTotal } from "@/lib/mock";

type Params = { id: string };

export function generateStaticParams(): Params[] {
  return buyerOrders.map((o) => ({ id: o.id }));
}

export default async function AdminOrderPage({ params }: { params: Promise<Params> }) {
  await requireSection("orders");
  const { id } = await params;
  const o = buyerOrders.find((x) => x.id === id);
  if (!o) notFound();
  const a = demoBuyer.address;

  return (
    <div className="max-w-3xl print:max-w-none">
      <div className="flex items-center justify-between print:hidden">
        <Link href="/admin/orders" className="text-xs text-accent">‹ All orders</Link>
        <PrintButton />
      </div>

      <article className="mt-4 rounded-3xl bg-white p-10 print:mt-0 print:rounded-none print:p-0">
        <header className="flex items-start justify-between border-b border-hairline pb-6">
          <div>
            <p className="text-sm font-bold tracking-[0.25em]">KENCRAFT</p>
            <p className="mt-1 text-[11px] text-muted">303 Fifth Ave., Suite 2006, New York, NY 10016</p>
          </div>
          <div className="text-right">
            <h1 className="text-2xl font-bold">Order #{o.id}</h1>
            <p className="text-xs text-muted">{o.date} · {o.terms}</p>
            <p className="mt-1 print:hidden"><StatusBadge status={o.status} /></p>
          </div>
        </header>

        <section className="grid grid-cols-2 gap-6 py-6 text-sm">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wide text-muted">Bill to</h2>
            <p className="mt-1">{demoBuyer.company}<br />{demoBuyer.user}<br />{demoBuyer.email}</p>
          </div>
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wide text-muted">Ship to</h2>
            <p className="mt-1">{demoBuyer.company}<br />{a.line1}<br />{a.city}, {a.state} {a.postalCode}</p>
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
            <tr className="font-semibold"><td colSpan={4} className="pt-4 text-right">Total</td><td className="pt-4 text-right">{money(orderTotal(o.lines))}</td></tr>
          </tfoot>
        </table>
      </article>
    </div>
  );
}
