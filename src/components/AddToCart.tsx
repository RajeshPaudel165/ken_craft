"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { addToCartAction } from "@/app/(shop)/actions";
import { cartChanged } from "@/lib/cart-events";
import { stockLabel } from "@/lib/customer";
import type { Variant } from "@/lib/mock";
import { btnPrimary, inputCls, money } from "./ui";

export function AddToCart({ variants }: { variants: Variant[] }) {
  const [qty, setQty] = useState<Record<string, number>>({});
  const [notice, setNotice] = useState("");
  const [pending, start] = useTransition();

  const lines = variants.filter((v) => (qty[v.sku] ?? 0) > 0);
  const total = lines.reduce((s, v) => s + v.price * (qty[v.sku] ?? 0), 0);

  const add = () =>
    start(async () => {
      try {
        const result = await addToCartAction(lines.map((v) => ({ sku: v.sku, qty: qty[v.sku] })));
        if (result.error) return setNotice(result.error);
        setQty({});
        setNotice("added");
        cartChanged();
      } catch {
        setNotice("Could not add to the cart. Please try again.");
      }
    });

  return (
    <div>
      <div className="overflow-x-auto rounded-2xl border border-hairline">
        <table className="w-full text-left text-xs">
          <thead className="bg-surface text-muted">
            <tr>
              <th className="p-3">SKU</th><th className="p-3">Size</th><th className="p-3">Stone</th>
              <th className="p-3">Finish</th><th className="p-3 text-right">Price</th><th className="p-3 w-24">Qty</th>
            </tr>
          </thead>
          <tbody>
            {variants.map((v) => (
              <tr key={v.sku} className="border-t border-hairline">
                <td className="p-3 font-medium">
                  {v.sku}
                  {v.stock === "made" && <span className="block text-[10px] font-normal text-muted">{stockLabel.made}</span>}
                </td>
                <td className="p-3">{v.size ?? "-"}
                  {v.height && <div>Height {v.height}</div>}
                  {v.weight && <div>Weight {v.weight}</div>}
                  {v.dimensions && <div>Dimensions {v.dimensions}</div>}</td>
                <td className="p-3">{v.stone ?? "-"}</td>
                <td className="p-3">{v.finish ?? "-"}</td>
                <td className="p-3 text-right font-medium">{v.price > 0 ? money(v.price) : "Price on request"}</td>
                <td className="p-2">
                  {!v.price ? "—" : v.stock === "out" ? (
                    <span className="text-[11px] text-[#9b2c1f]">{stockLabel.out}</span>
                  ) : (
                  <input
                    aria-label={`Quantity for ${v.sku}`}
                    type="number"
                    min={0}
                    step={1}
                    inputMode="numeric"
                    value={qty[v.sku] ?? ""}
                    onChange={(e) => {
                      setNotice("");
                      // whole, non-negative quantities only
                      const n = Math.max(0, Math.min(10000, Math.floor(Number(e.target.value) || 0)));
                      setQty((q) => ({ ...q, [v.sku]: n }));
                    }}
                    className={`${inputCls} !px-2 !py-2`}
                  />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-5 flex items-center gap-4">
        <button disabled={lines.length === 0 || pending} onClick={add} className={btnPrimary}>
          {pending ? "Adding…" : `Add to cart${total > 0 ? ` · ${money(total)}` : ""}`}
        </button>
        {notice === "added" ? (
          <span role="status" className="text-xs text-muted">
            Added. <Link href="/cart" className="text-accent">View cart ›</Link>
          </span>
        ) : (
          notice && <span role="alert" className="text-xs text-[#9b2c1f]">{notice}</span>
        )}
      </div>
    </div>
  );
}
