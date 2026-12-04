"use client";

import { useState } from "react";
import type { AccountStatus, PaymentTerm } from "@/lib/mock";
import { btnDark, btnGhost, btnPrimary, inputCls, StatusBadge } from "./ui";

const allTerms: PaymentTerm[] = ["Net 30", "Net 45", "COD"];

export function ReviewControls({ initial, certificate }: { initial: AccountStatus; certificate: string }) {
  const [status, setStatus] = useState<AccountStatus>(initial);
  const [terms, setTerms] = useState<PaymentTerm[]>(["COD"]);
  const [reason, setReason] = useState("");
  const [viewed, setViewed] = useState(false);

  const toggle = (t: PaymentTerm) => setTerms((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t]));

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-white p-7">
        <h2 className="text-sm font-semibold">Resale certificate</h2>
        <p className="mt-1 text-xs text-muted">Stored privately. Each view is logged and uses a link that expires in minutes.</p>
        <div className="mt-4 flex items-center gap-3">
          <span className="rounded-xl bg-surface px-3 py-2 text-xs">{certificate}</span>
          <button onClick={() => setViewed(true)} className={btnGhost}>View certificate</button>
        </div>
        {viewed && <p role="status" className="mt-3 text-xs text-muted">Demo: this would open a short-lived signed link and add an audit log entry.</p>}
      </section>

      <section className="rounded-3xl bg-white p-7">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-semibold">Decision</h2>
          <StatusBadge status={status} />
        </div>

        <fieldset className="mt-4">
          <legend className="text-xs font-medium">Allowed payment terms</legend>
          <div className="mt-2 flex gap-5">
            {allTerms.map((t) => (
              <label key={t} className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={terms.includes(t)} onChange={() => toggle(t)} className="size-4 accent-[#0066cc]" />
                {t}
              </label>
            ))}
          </div>
        </fieldset>

        <label className="mt-5 block text-xs font-medium">
          Reason (sent to the applicant if declined)
          <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} className={`${inputCls} mt-1.5`} />
        </label>

        <div className="mt-5 flex gap-3">
          <button disabled={terms.length === 0} onClick={() => setStatus("approved")} className={btnPrimary}>Approve and email</button>
          <button onClick={() => setStatus("declined")} className={btnDark}>Decline and email</button>
        </div>
      </section>
    </div>
  );
}
