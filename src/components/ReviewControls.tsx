"use client";

import { useState, useTransition } from "react";
import { reviewAccount } from "@/app/admin/(panel)/accounts/actions";
import { termLabel, type TermCode } from "@/lib/products";
import { btnDark, btnPrimary, inputCls, StatusBadge } from "./ui";

type AccountStatus = "pending" | "approved" | "declined";
const allTerms: TermCode[] = ["net30", "net45", "cod"];

export function ReviewControls({ id, initial, initialTerms }: { id: string; initial: AccountStatus; initialTerms: TermCode[] }) {
  const [terms, setTerms] = useState<TermCode[]>(initialTerms.length ? initialTerms : ["cod"]);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  const toggle = (t: TermCode) => setTerms((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t]));
  const decide = (decision: "approved" | "declined") =>
    startTransition(async () => {
      setError("");
      const res = await reviewAccount({ id, decision, terms, reason });
      if (res.error) setError(res.error);
    });

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-white p-7">
        <h2 className="text-sm font-semibold">Resale certificate</h2>
        <p className="mt-1 text-xs text-muted">Applicants email their certificate to sales@kencraft.com for now. Private uploads come later.</p>
      </section>

      <section className="rounded-3xl bg-white p-7">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-semibold">Decision</h2>
          <StatusBadge status={initial} />
        </div>

        <fieldset className="mt-4">
          <legend className="text-xs font-medium">Allowed payment terms</legend>
          <div className="mt-2 flex gap-5">
            {allTerms.map((t) => (
              <label key={t} className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={terms.includes(t)} onChange={() => toggle(t)} className="size-4 accent-[#0066cc]" />
                {termLabel[t]}
              </label>
            ))}
          </div>
        </fieldset>

        <label className="mt-5 block text-xs font-medium">
          Reason (kept on the account if declined)
          <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} maxLength={1000} className={`${inputCls} mt-1.5`} />
        </label>

        {error && <p role="alert" className="mt-4 text-xs text-[#9b2c1f]">{error}</p>}
        <div className="mt-5 flex gap-3">
          <button disabled={terms.length === 0 || pending} onClick={() => decide("approved")} className={btnPrimary}>Approve</button>
          <button disabled={pending} onClick={() => decide("declined")} className={btnDark}>Decline</button>
        </div>
      </section>
    </div>
  );
}
