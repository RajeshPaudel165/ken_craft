"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import { placeOrderAction } from "@/app/(shop)/actions";
import { cartChanged } from "@/lib/cart-events";
import { btnPrimary } from "./ui";

// children: the order fields. summary: the order summary above the button.
export function CheckoutForm({ children, summary }: { children: ReactNode; summary: ReactNode }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    start(async () => {
      try {
        const result = await placeOrderAction(data);
        if (!result.number) return setError(result.error ?? "The order was not placed.");
        cartChanged();
        router.push(`/checkout/confirmation?order=${result.number}`);
      } catch {
        setError("Something went wrong. Check your order history before trying again.");
      }
    });
  }

  return (
    <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <div className="space-y-6">{children}</div>
      <aside className="h-fit space-y-3 rounded-3xl bg-surface p-7">
        {summary}
        {error && <p role="alert" className="rounded-xl bg-[#fde4e1] p-3 text-xs text-[#9b2c1f]">{error}</p>}
        <button disabled={pending} className={`${btnPrimary} w-full`}>{pending ? "Placing order…" : "Place order"}</button>
      </aside>
    </form>
  );
}
