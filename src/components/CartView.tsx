"use client";

import Link from "next/link";
import { useEffect, useTransition } from "react";
import { setCartQtyAction } from "@/app/(shop)/actions";
import { cartChanged } from "@/lib/cart-events";
import { stockLabel } from "@/lib/customer";
import { ORDER_MINIMUM } from "@/lib/mock";
import type { CartLine } from "@/lib/orders";
import { Thumb } from "./Thumb";
import { btnGhost, btnPrimary, inputCls, money } from "./ui";

export function CartView({ lines }: { lines: CartLine[] }) {
  const [pending, start] = useTransition();
  const subtotal = lines.reduce((s, l) => s + l.qty * l.price, 0);
  const short = Math.max(0, ORDER_MINIMUM - subtotal);
  const soldOut = lines.some((l) => l.stock === "out");
  useEffect(() => {
    cartChanged();
  }, [lines]);

  const setQty = (sku: string, qty: number) =>
    start(async () => {
      await setCartQtyAction(sku, qty);
      cartChanged();
    });

  if (lines.length === 0) {
    return (
      <div className="rounded-3xl bg-surface p-12 text-center">
        <p className="text-sm text-muted">Your cart is empty.</p>
        <Link href="/catalog" className={`${btnPrimary} mt-5`}>Browse the catalog</Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <ul aria-busy={pending} className={`divide-y divide-hairline rounded-3xl border border-hairline ${pending ? "opacity-60" : ""}`}>
        {lines.map((l) => (
          <li key={l.sku} className="flex flex-wrap items-center gap-4 p-5">
            <Thumb sku={l.sku} src={l.image} className="size-16" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{l.name}</p>
              <p className="text-[11px] text-muted">{l.sku}{l.detail && ` · ${l.detail}`}</p>
              {l.stock && <p className={`text-[11px] ${l.stock === "out" ? "font-medium text-[#9b2c1f]" : "text-muted"}`}>{stockLabel[l.stock]}</p>}
              <button disabled={pending} onClick={() => setQty(l.sku, 0)} className="mt-1 text-[11px] text-accent">
                Remove
              </button>
            </div>
            {/* Saved when you leave the field or press Enter; keyed so it shows the saved value. */}
            <input
              key={l.qty}
              aria-label={`Quantity for ${l.sku}`}
              type="number"
              min={1}
              step={1}
              defaultValue={l.qty}
              onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
              onBlur={(e) => {
                const n = Math.max(1, Math.min(10000, Math.floor(Number(e.target.value) || 1)));
                e.target.value = String(n);
                if (n !== l.qty) setQty(l.sku, n);
              }}
              className={`${inputCls} !w-20 !px-3 !py-2`}
            />
            <p className="w-20 text-right text-sm">{money(l.price)}</p>
            <p className="w-24 text-right text-sm font-semibold">{money(l.qty * l.price)}</p>
          </li>
        ))}
      </ul>

      <aside className="h-fit space-y-4 rounded-3xl bg-surface p-7">
        <h2 className="font-semibold">Order summary</h2>
        <p className="flex justify-between text-sm"><span>Subtotal</span><span className="font-semibold">{money(subtotal)}</span></p>
        <p className="text-[11px] text-muted">Shipping is arranged after your order is received. Final totals are confirmed at checkout.</p>
        {short > 0 && (
          <p role="alert" className="rounded-xl bg-[#fff4d6] p-3 text-xs text-[#7a5a00]">
            Order minimum is {money(ORDER_MINIMUM)}. Add {money(short)} more to check out.
          </p>
        )}
        {soldOut && (
          <p role="alert" className="rounded-xl bg-[#fde4e1] p-3 text-xs text-[#9b2c1f]">Remove the out of stock items to check out.</p>
        )}
        {short > 0 || soldOut || pending ? (
          <button disabled className={`${btnPrimary} w-full`}>Check out</button>
        ) : (
          <Link href="/checkout" className={`${btnPrimary} w-full`}>Check out</Link>
        )}
        <Link href="/catalog" className={`${btnGhost} w-full`}>Keep shopping</Link>
      </aside>
    </div>
  );
}
