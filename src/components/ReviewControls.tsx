"use client";

import { useState, useTransition } from "react";
import { decideAccountAction } from "@/app/admin/(panel)/accounts/actions";
import { btnDark, btnPrimary, inputCls, StatusBadge } from "./ui";

type Props = {
  id: string;
  status: "pending" | "approved" | "declined";
  terms: string[];
  reason: string;
  termLabels: Record<string, string>;
};

export function ReviewControls({ id, status, terms, reason, termLabels }: Props) {
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  // Submitted by hand so the ticked boxes and typed reason stay if something fails.
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement;
    const data = new FormData(event.currentTarget, submitter);
    start(async () => setError((await decideAccountAction({}, data)).error ?? ""));
  };

  return (
    <form onSubmit={submit} className="rounded-3xl bg-white p-7">
      <input type="hidden" name="id" value={id} />
      <div className="flex items-center gap-3">
        <h2 className="text-sm font-semibold">Decision</h2>
        <StatusBadge status={status} />
      </div>
      <p className="mt-2 text-xs text-muted">Check the resale certificate sent to sales@kencraft.com before approving.</p>

      <fieldset className="mt-4">
        <legend className="text-xs font-medium">Allowed payment terms</legend>
        <div className="mt-2 flex gap-5">
          {Object.entries(termLabels).map(([value, label]) => (
            <label key={value} className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="terms" value={value} defaultChecked={terms.length ? terms.includes(value) : value === "cod"} className="size-4 accent-[#0066cc]" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="mt-5 block text-xs font-medium">
        Reason if declined (kept on file; not emailed)
        <textarea name="reason" defaultValue={reason} rows={3} maxLength={500} className={`${inputCls} mt-1.5`} />
      </label>

      {error && <p role="alert" className="mt-4 rounded-xl bg-[#fde4e1] p-3 text-xs text-[#9b2c1f]">{error}</p>}

      <div className="mt-5 flex gap-3">
        <button name="decision" value="approve" disabled={pending} className={btnPrimary}>Approve</button>
        <button name="decision" value="decline" disabled={pending} className={btnDark}>Decline</button>
      </div>
    </form>
  );
}
