"use client";

import { useState, useTransition, type FormEvent } from "react";
import { addAddressAction } from "@/app/(shop)/actions";
import { btnGhost, Field } from "./ui";

export function AddressForm() {
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    start(async () => {
      const result = await addAddressAction(data);
      setError(result.error ?? "");
      if (!result.error) form.reset();
    });
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-3xl border border-hairline p-7">
      <h2 className="text-sm font-semibold">Add an address</h2>
      <Field label="Street address" name="line1" required autoComplete="address-line1" />
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="City" name="city" required />
        <Field label="State" name="state" required />
        <Field label="ZIP" name="zip" required />
      </div>
      {error && <p role="alert" className="text-xs text-[#9b2c1f]">{error}</p>}
      <button disabled={pending} className={btnGhost}>{pending ? "Saving…" : "Save address"}</button>
    </form>
  );
}
