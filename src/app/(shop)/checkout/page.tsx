import Link from "next/link";
import { placeOrder } from "@/app/(shop)/actions";
import { ActionForm } from "@/components/ActionForm";
import { btnPrimary, Container, Field, inputCls, money, PageTitle } from "@/components/ui";
import { requireApprovedBuyer } from "@/lib/auth/buyer";
import { getCartLines } from "@/lib/data/cart";
import { getAddresses } from "@/lib/data/orders";
import { ORDER_MINIMUM, termLabel } from "@/lib/products";

export const metadata = { title: "Checkout | KenCraft" };

export default async function CheckoutPage() {
  const { buyer } = await requireApprovedBuyer();
  const [lines, addresses] = await Promise.all([getCartLines(buyer.userId), getAddresses(buyer.accountId)]);
  const subtotal = lines.reduce((s, l) => s + l.qty * l.price, 0);
  return (
    <>
      <PageTitle
        crumbs={[{ label: "Catalog", href: "/catalog" }, { label: "Cart", href: "/cart" }, { label: "Checkout" }]}
        eyebrow="Checkout"
        title="Review and place your order."
      />
      <Container>
        {lines.length === 0 ? (
          <p className="text-sm text-muted">Your cart is empty. <Link href="/catalog" className="text-accent">Browse the catalog ›</Link></p>
        ) : (
          <ActionForm action={placeOrder} className="grid gap-8 lg:grid-cols-[1fr_340px]">
            <div className="space-y-6">
              <fieldset className="space-y-3 rounded-3xl border border-hairline p-7">
                <legend className="px-2 text-sm font-semibold">Ship to</legend>
                {addresses.map((a, i) => (
                  <label key={a.id} className="flex gap-3 text-sm">
                    <input type="radio" name="addressId" value={a.id} required defaultChecked={i === 0} className="mt-1 accent-[#0066cc]" />
                    <span>{buyer.company}<br />{a.line1}{a.line2 ? <>, {a.line2}</> : null}<br />{a.city}, {a.state} {a.postalCode}</span>
                  </label>
                ))}
                {addresses.length === 0 && <p className="text-sm text-muted">No address on file. Add one under <Link href="/account/addresses" className="text-accent">Account</Link>.</p>}
                <p className="text-[11px] text-muted">Manage addresses under Account.</p>
              </fieldset>

              <fieldset className="space-y-3 rounded-3xl border border-hairline p-7">
                <legend className="px-2 text-sm font-semibold">Payment terms</legend>
                {buyer.terms.map((t, i) => (
                  <label key={t} className="flex items-center gap-3 text-sm">
                    <input type="radio" name="terms" value={t} required defaultChecked={i === 0} className="accent-[#0066cc]" />
                    {termLabel[t]}
                  </label>
                ))}
                <p className="text-[11px] text-muted">Only the terms approved for your account are shown.</p>
              </fieldset>

              <Field label="PO number (optional)" name="po" />
              <Field label="Order notes (optional)" name="notes">
                <textarea name="notes" rows={3} maxLength={1000} className={inputCls} />
              </Field>
            </div>

            <aside className="h-fit space-y-3 rounded-3xl bg-surface p-7">
              <h2 className="font-semibold">Order summary</h2>
              <ul className="space-y-2 text-xs">
                {lines.map((l) => (
                  <li key={l.sku} className="flex justify-between gap-3">
                    <span>{l.qty} × {l.name} <span className="text-muted">({l.sku})</span></span>
                    <span>{money(l.qty * l.price)}</span>
                  </li>
                ))}
              </ul>
              <p className="flex justify-between border-t border-hairline pt-3 text-sm font-semibold">
                <span>Subtotal</span><span>{money(subtotal)}</span>
              </p>
              <p className="text-[11px] text-muted">Minimum order {money(ORDER_MINIMUM)}. Prices and totals are confirmed by our system when you submit.</p>
              <button disabled={addresses.length === 0 || subtotal < ORDER_MINIMUM} className={`${btnPrimary} w-full`}>Place order</button>
            </aside>
          </ActionForm>
        )}
      </Container>
    </>
  );
}
