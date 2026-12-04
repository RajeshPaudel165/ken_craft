import { DemoForm } from "@/components/DemoForm";
import { btnPrimary, Container, Field, inputCls, money, PageTitle } from "@/components/ui";
import { demoBuyer, demoCart, ORDER_MINIMUM } from "@/lib/mock";

export const metadata = { title: "Checkout | KenCraft" };

export default function CheckoutPage() {
  const subtotal = demoCart.reduce((s, l) => s + l.qty * l.price, 0);
  const a = demoBuyer.address;
  return (
    <>
      <PageTitle
        crumbs={[{ label: "Catalog", href: "/catalog" }, { label: "Cart", href: "/cart" }, { label: "Checkout" }]}
        eyebrow="Checkout"
        title="Review and place your order."
      />
      <Container>
        <DemoForm next="/checkout/confirmation" className="grid gap-8 lg:grid-cols-[1fr_340px]">
          <div className="space-y-6">
            <fieldset className="space-y-3 rounded-3xl border border-hairline p-7">
              <legend className="px-2 text-sm font-semibold">Ship to</legend>
              <label className="flex gap-3 text-sm">
                <input type="radio" name="ship" defaultChecked className="mt-1 accent-[#0066cc]" />
                <span>{demoBuyer.company}<br />{a.line1}<br />{a.city}, {a.state} {a.postalCode}</span>
              </label>
              <p className="text-[11px] text-muted">Manage addresses under Account.</p>
            </fieldset>

            <fieldset className="space-y-3 rounded-3xl border border-hairline p-7">
              <legend className="px-2 text-sm font-semibold">Payment terms</legend>
              {demoBuyer.terms.map((t, i) => (
                <label key={t} className="flex items-center gap-3 text-sm">
                  <input type="radio" name="terms" defaultChecked={i === 0} className="accent-[#0066cc]" />
                  {t}
                </label>
              ))}
              <p className="text-[11px] text-muted">Only the terms approved for your account are shown.</p>
            </fieldset>

            <Field label="PO number (optional)" name="po" />
            <Field label="Order notes (optional)" name="notes">
              <textarea name="notes" rows={3} className={inputCls} />
            </Field>
          </div>

          <aside className="h-fit space-y-3 rounded-3xl bg-surface p-7">
            <h2 className="font-semibold">Order summary</h2>
            <ul className="space-y-2 text-xs">
              {demoCart.map((l) => (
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
            <button className={`${btnPrimary} w-full`}>Place order</button>
          </aside>
        </DemoForm>
      </Container>
    </>
  );
}
