"use client";

import { useState, useTransition } from "react";
import { addToCartAction } from "@/app/(shop)/actions";
import { cartChanged } from "@/lib/cart-events";
import { inputCls } from "./ui";

export function QuickAdd({ sku }: { sku: string }) {
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState("");
  const [pending, start] = useTransition();

  return (
    <form
      className="mt-2"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          try {
            const result = await addToCartAction([{ sku, qty }]);
            setNote(result.error ?? `Added ${qty}`);
            cartChanged();
          } catch {
            setNote("Could not add. Try again.");
          }
        });
      }}
    >
      <div className="flex gap-2">
        <input
          type="number"
          min={1}
          max={10000}
          value={qty}
          aria-label={`Quantity for ${sku}`}
          onChange={(e) => {
            setNote("");
            setQty(Math.max(1, Math.min(10000, Math.floor(Number(e.target.value) || 1))));
          }}
          className={`${inputCls} !w-16 !px-3 !py-1.5`}
        />
        <button disabled={pending} className="flex-1 rounded-full bg-accent px-3 text-xs font-medium text-white disabled:opacity-50">
          {pending ? "Adding…" : "Add"}
        </button>
      </div>
      <p role="status" className="mt-1 h-4 text-center text-[11px] text-muted">{note}</p>
    </form>
  );
}
