"use client";

import { useState, useTransition } from "react";
import { addToCart } from "@/app/(shop)/actions";
import Link from "next/link";
import type { Variant } from "@/lib/products";
import { btnPrimary, inputCls, money } from "./ui";

export function AddToCart({ variants }: { variants: Variant[] }) {
  const [qty, setQty] = useState<Record<string, number>>({});
  const [added, setAdded] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  const submit = () =>
    startTransition(async () => {
      setError("");
      const res = await addToCart(lines.map((v) => ({ sku: v.sku, qty: qty[v.sku] ?? 0 })));
      if (res.ok) {
        setAdded(true);
        setQty({});
      } else setError(res.error ?? "Something went wrong.");
    });

  const lines = variants.filter((v) => (qty[v.sku] ?? 0) > 0);
  const total = lines.reduce((s, v) => s + v.price * (qty[v.sku] ?? 0), 0);

  return (
    <div>
      <div className="overflow-hidden rounded-2xl border border-hairline">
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
                <td className="p-3 font-medium">{v.sku}</td>
                <td className="p-3">{v.size ?? "-"}</td>
                <td className="p-3">{v.stone ?? "-"}</td>
                <td className="p-3">{v.finish ?? "-"}</td>
                <td className="p-3 text-right font-medium">{money(v.price)}</td>
                <td className="p-2">
                  <input
                    aria-label={`Quantity for ${v.sku}`}
                    type="number"
                    min={0}
                    step={1}
                    inputMode="numeric"
                    value={qty[v.sku] ?? ""}
                    onChange={(e) => {
                      setAdded(false);
                      // whole, non-negative quantities only
                      const n = Math.max(0, Math.floor(Number(e.target.value) || 0));
                      setQty((q) => ({ ...q, [v.sku]: n }));
                    }}
                    className={`${inputCls} !px-2 !py-2`}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-5 flex items-center gap-4">
        <button disabled={lines.length === 0 || pending} onClick={submit} className={btnPrimary}>
          {pending ? "Adding…" : `Add to cart${total > 0 ? ` · ${money(total)}` : ""}`}
        </button>
        {added && (
          <span role="status" className="text-xs text-muted">
            Added. <Link href="/cart" className="text-accent">View cart ›</Link>
          </span>
        )}
        {error && <span role="alert" className="text-xs text-[#c4401d]">{error}</span>}
      </div>
    </div>
  );
}
