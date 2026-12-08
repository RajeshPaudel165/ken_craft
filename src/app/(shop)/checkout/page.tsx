import { redirect } from "next/navigation";
import { CheckoutForm } from "@/components/CheckoutForm";
import { Container, Field, inputCls, money, PageTitle } from "@/components/ui";
import { requireBuyer } from "@/lib/buyer-auth";
import { paymentTerms, type Term } from "@/lib/buyers";
import { ORDER_MINIMUM } from "@/lib/mock";
import { getCart, listAddresses } from "@/lib/orders";

export const metadata = { title: "Checkout | KenCraft" };

export default async function CheckoutPage() {
  const buyer = await requireBuyer();
  const lines = await getCart(buyer.userId);
  if (lines.length === 0 || lines.some((l) => l.stock === "out")) redirect("/cart");
  const addresses = await listAddresses(buyer.accountId);
  const subtotal = lines.reduce((s, l) => s + l.qty * l.price, 0);
  const terms = (Object.keys(paymentTerms) as Term[]).filter((t) => buyer.terms.includes(paymentTerms[t]));

  return (
    <>
      <PageTitle
        crumbs={[{ label: "Catalog", href: "/catalog" }, { label: "Cart", href: "/cart" }, { label: "Checkout" }]}
        eyebrow="Checkout"
        title="Review and place your order."
      />
      <Container>
        <CheckoutForm
          summary={
            <>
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
              <p className="text-[11px] text-muted">Minimum order {money(ORDER_MINIMUM)}.</p>
            </>
          }
        >
          <fieldset className="space-y-3 rounded-3xl border border-hairline p-7">
            <legend className="px-2 text-sm font-semibold">Ship to</legend>
            {addresses.map((a, i) => (
              <label key={a.id} className="flex gap-3 text-sm">
                <input type="radio" name="addressId" value={a.id} required defaultChecked={i === 0} className="mt-1 accent-[#0066cc]" />
                <span>{buyer.company}<br />{a.line1}<br />{a.city}, {a.state} {a.postalCode}</span>
              </label>
            ))}
            <p className="text-[11px] text-muted">Manage addresses under Account.</p>
          </fieldset>

          <fieldset className="space-y-3 rounded-3xl border border-hairline p-7">
            <legend className="px-2 text-sm font-semibold">Payment terms</legend>
            {terms.map((t, i) => (
              <label key={t} className="flex items-center gap-3 text-sm">
                <input type="radio" name="term" value={t} required defaultChecked={buyer.defaultTerm && terms.includes(buyer.defaultTerm) ? t === buyer.defaultTerm : i === 0} className="accent-[#0066cc]" />
                {paymentTerms[t]}
              </label>
            ))}
            <p className="text-[11px] text-muted">Only the terms approved for your account are shown.</p>
          </fieldset>

          <Field label="PO number (optional)" name="po" />
          <Field label="Order notes (optional)" name="notes">
            <textarea name="notes" rows={3} maxLength={1000} className={inputCls} />
          </Field>
        </CheckoutForm>
      </Container>
    </>
  );
}
