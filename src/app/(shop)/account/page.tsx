import Link from "next/link";
import { StatusBadge } from "@/components/ui";
import { requireApprovedBuyer } from "@/lib/auth/buyer";
import { getBuyerOrders } from "@/lib/data/orders";
import { termLabel } from "@/lib/products";

export const metadata = { title: "Account | KenCraft" };

export default async function AccountPage() {
  const session = await requireApprovedBuyer();
  const { buyer } = session;
  const orders = await getBuyerOrders(buyer.accountId);
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <section className="rounded-3xl bg-surface p-7">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-muted">Account</h2>
        <p className="mt-3 text-sm font-semibold">{buyer.company}</p>
        <p className="text-xs text-muted">{session.name}<br />{session.email}</p>
        <p className="mt-3"><StatusBadge status={buyer.status} /></p>
      </section>
      <section className="rounded-3xl bg-surface p-7">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-muted">Payment terms</h2>
        <ul className="mt-3 space-y-1 text-sm">
          {buyer.terms.map((t) => <li key={t}>{termLabel[t]}</li>)}
        </ul>
        <p className="mt-3 text-[11px] text-muted">Set by our account team when your application was approved.</p>
      </section>
      <section className="rounded-3xl bg-surface p-7">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-muted">Recent orders</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {orders.slice(0, 3).map((o) => (
            <li key={o.id}><Link href={`/account/orders/${o.number}`} className="text-accent">#{o.number}</Link> <span className="text-xs text-muted">{o.date}</span></li>
          ))}
          {orders.length === 0 && <li className="text-xs text-muted">No orders yet.</li>}
        </ul>
      </section>
    </div>
  );
}
