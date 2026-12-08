import { clearCartAction, quickOrderAction } from "@/app/(shop)/actions";
import { ActionForm } from "@/components/ActionForm";
import { CartView } from "@/components/CartView";
import { btnGhost, Container, inputCls, PageTitle } from "@/components/ui";
import { requireBuyer } from "@/lib/buyer-auth";
import { getCart } from "@/lib/orders";

export const metadata = { title: "Cart | KenCraft" };

export default async function CartPage() {
  const buyer = await requireBuyer();
  const lines = await getCart(buyer.userId);
  return (
    <>
      <PageTitle crumbs={[{ label: "Catalog", href: "/catalog" }, { label: "Cart" }]} eyebrow="Wholesale order" title="Your cart." />
      <Container>
        <CartView lines={lines} />
        <div className="mt-8 grid items-start gap-4 md:grid-cols-2">
          <details className="rounded-3xl border border-hairline p-7 text-sm">
            <summary className="cursor-pointer font-semibold">Order by SKU</summary>
            <p className="mt-3 text-xs text-muted">Paste your reorder list, one item per line: SKU, then quantity.</p>
            <ActionForm action={quickOrderAction} submit="Add to cart" className="mt-3 space-y-3" buttonClass={btnGhost}>
              <textarea name="list" required rows={5} maxLength={5000} aria-label="SKUs and quantities" placeholder={"KC1002-7, 12\nKC1003-4, 24"} className={`${inputCls} font-mono`} />
            </ActionForm>
          </details>
          {lines.length > 0 && (
            <details className="rounded-3xl border border-hairline p-7 text-sm">
              <summary className="cursor-pointer font-semibold">Empty the cart</summary>
              <form action={clearCartAction} className="mt-3 space-y-3">
                <label className="flex items-center gap-2 text-xs">
                  <input type="checkbox" name="sure" required className="size-4" /> Yes, remove everything in the cart.
                </label>
                <button className={btnGhost}>Empty cart</button>
              </form>
            </details>
          )}
        </div>
      </Container>
    </>
  );
}
