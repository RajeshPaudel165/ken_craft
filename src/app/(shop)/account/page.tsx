import Link from "next/link";
import { StatusBadge } from "@/components/ui";
import { requireBuyer } from "@/lib/buyer-auth";
import { customerStatus } from "@/lib/customer";
import { listOrders } from "@/lib/orders";

export const metadata = { title: "Account | KenCraft" };

export default async function AccountPage() {
  const buyer = await requireBuyer();
  const recent = (await listOrders(buyer.accountId)).slice(0, 3);
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <section className="rounded-3xl bg-surface p-7">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-muted">Account</h2>
        <p className="mt-3 text-sm font-semibold">{buyer.company}</p>
        <p className="text-xs text-muted">{buyer.name}<br />{buyer.email}</p>
        <p className="mt-3"><StatusBadge status="approved" /></p>
        <p className="mt-3"><Link href="/account/settings" className="text-xs text-accent">Edit details and settings ›</Link></p>
      </section>
      <section className="rounded-3xl bg-surface p-7">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-muted">Payment terms</h2>
        <ul className="mt-3 space-y-1 text-sm">
          {buyer.terms.map((t) => <li key={t}>{t}</li>)}
        </ul>
        <p className="mt-3 text-[11px] text-muted">Set by our account team when your application was approved.</p>
      </section>
      <section className="rounded-3xl bg-surface p-7">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-muted">Recent orders</h2>
        {recent.length === 0 ? (
          <p className="mt-3 text-sm text-muted">No orders yet.</p>
        ) : (
          <ul className="mt-3 space-y-2 text-sm">
            {recent.map((o) => (
              <li key={o.number}>
                <Link href={`/account/orders/${o.number}`} className="text-accent">#{o.number}</Link>{" "}
                <span className="text-xs text-muted">{o.date} · {customerStatus(o.status)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
