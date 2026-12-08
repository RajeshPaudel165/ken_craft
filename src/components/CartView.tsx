"use client";

import Link from "next/link";
import { useOptimistic, useTransition } from "react";
import { setCartQty } from "@/app/(shop)/actions";
import type { CartLine } from "@/lib/data/cart";
import { ORDER_MINIMUM } from "@/lib/products";
import type { ArtKind } from "@/lib/site";
import { Thumb } from "./Thumb";
import { btnGhost, btnPrimary, inputCls, money } from "./ui";

type Line = CartLine & { art?: ArtKind; collection?: string };

// Lines come from the server; edits save straight away through setCartQty.
export function CartView({ lines: saved }: { lines: Line[] }) {
  const [, startTransition] = useTransition();
  const [lines, setLines] = useOptimistic(saved, (ls: Line[], change: { sku: string; qty: number }) =>
    change.qty === 0 ? ls.filter((l) => l.sku !== change.sku) : ls.map((l) => (l.sku === change.sku ? { ...l, qty: change.qty } : l)),
  );
  const save = (sku: string, qty: number) =>
    startTransition(async () => {
      setLines({ sku, qty });
      await setCartQty(sku, qty);
    });
  const subtotal = lines.reduce((s, l) => s + l.qty * l.price, 0);
  const short = Math.max(0, ORDER_MINIMUM - subtotal);

  const setQty = (sku: string, raw: string) => save(sku, Math.max(1, Math.floor(Number(raw) || 1)));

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
      <ul className="divide-y divide-hairline rounded-3xl border border-hairline">
        {lines.map((l) => (
          <li key={l.sku} className="flex items-center gap-4 p-5">
            <Thumb sku={l.sku} art={l.art} collection={l.collection} className="size-16" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{l.name}</p>
              <p className="text-[11px] text-muted">{l.sku} · {l.detail}</p>
              <button onClick={() => save(l.sku, 0)} className="mt-1 text-[11px] text-accent">
                Remove
              </button>
            </div>
            <input
              aria-label={`Quantity for ${l.sku}`}
              type="number"
              min={1}
              step={1}
              value={l.qty}
              onChange={(e) => setQty(l.sku, e.target.value)}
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
        {short > 0 ? (
          <button disabled className={`${btnPrimary} w-full`}>Check out</button>
        ) : (
          <Link href="/checkout" className={`${btnPrimary} w-full`}>Check out</Link>
        )}
        <Link href="/catalog" className={`${btnGhost} w-full`}>Keep shopping</Link>
      </aside>
    </div>
  );
}
