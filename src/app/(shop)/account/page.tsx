import Link from "next/link";
import { StatusBadge } from "@/components/ui";
import { buyerOrders, demoBuyer } from "@/lib/mock";

export const metadata = { title: "Account | KenCraft" };

export default function AccountPage() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <section className="rounded-3xl bg-surface p-7">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-muted">Account</h2>
        <p className="mt-3 text-sm font-semibold">{demoBuyer.company}</p>
        <p className="text-xs text-muted">{demoBuyer.user}<br />{demoBuyer.email}</p>
        <p className="mt-3"><StatusBadge status="approved" /></p>
      </section>
      <section className="rounded-3xl bg-surface p-7">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-muted">Payment terms</h2>
        <ul className="mt-3 space-y-1 text-sm">
          {demoBuyer.terms.map((t) => <li key={t}>{t}</li>)}
        </ul>
        <p className="mt-3 text-[11px] text-muted">Set by our account team when your application was approved.</p>
      </section>
      <section className="rounded-3xl bg-surface p-7">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-muted">Recent orders</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {buyerOrders.slice(0, 3).map((o) => (
            <li key={o.id}><Link href={`/account/orders/${o.id}`} className="text-accent">#{o.id}</Link> <span className="text-xs text-muted">{o.date}</span></li>
          ))}
        </ul>
      </section>
    </div>
  );
}
