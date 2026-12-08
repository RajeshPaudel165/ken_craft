"use client";

import { useState, useTransition } from "react";
import { createResetLinkAction } from "@/app/admin/(panel)/accounts/actions";
import { btnGhost, inputCls } from "./ui";

export function ResetLink({ email }: { email: string }) {
  const [result, setResult] = useState<{ ok?: boolean; message?: string }>({});
  const [copied, setCopied] = useState(false);
  const [pending, start] = useTransition();

  const create = () =>
    start(async () => {
      const data = new FormData();
      data.set("email", email);
      setCopied(false);
      setResult(await createResetLinkAction(data));
    });

  return (
    <div className="space-y-2">
      <button type="button" disabled={pending} onClick={create} className={btnGhost}>
        {pending ? "Creating…" : "Create password reset link"}
      </button>
      {result.ok ? (
        <div className="space-y-2">
          <p className="text-xs text-muted">Send this to {email} yourself. It works once, for 24 hours, and is not shown again.</p>
          <div className="flex gap-2">
            <input readOnly value={result.message} aria-label="Reset link" onFocus={(e) => e.target.select()} className={inputCls} />
            <button type="button" onClick={() => navigator.clipboard.writeText(result.message!).then(() => setCopied(true))} className={btnGhost}>
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        </div>
      ) : (
        result.message && <p role="alert" className="text-xs text-[#9b2c1f]">{result.message}</p>
      )}
    </div>
  );
}
