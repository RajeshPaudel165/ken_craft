"use client";

import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import { btnPrimary } from "./ui";

type Result = { ok?: boolean; message?: string };

// A form that calls a server action and shows its answer. Typed values are kept when
// the server rejects something.
export function ActionForm({
  action,
  submit,
  children,
  className = "space-y-4",
  buttonClass = btnPrimary,
  replaceOnSuccess = false,
  keep = false,
  prepare,
}: {
  action: (data: FormData) => Promise<Result>;
  submit: string;
  children?: ReactNode;
  className?: string;
  buttonClass?: string;
  replaceOnSuccess?: boolean; // show only the answer once it works
  keep?: boolean; // for settings: leave the values in place after saving
  prepare?: (data: FormData) => void;
}) {
  const [result, setResult] = useState<Result>({});
  const [pending, start] = useTransition();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    prepare?.(data);
    start(async () => {
      try {
        const answer = await action(data);
        setResult(answer);
        if (answer.ok && !keep) form.reset();
      } catch {
        setResult({ message: "Something went wrong. Please try again." });
      }
    });
  }

  const answer = result.message && (
    <p role={result.ok ? "status" : "alert"} className={`rounded-2xl p-4 text-sm ${result.ok ? "bg-[#dff5e3] text-[#17622b]" : "bg-[#fde4e1] text-[#9b2c1f]"}`}>
      {result.message}
    </p>
  );
  if (replaceOnSuccess && result.ok) return answer;

  return (
    <form onSubmit={onSubmit} onInput={() => setResult({})} className={className}>
      {children}
      {answer}
      <button disabled={pending} className={buttonClass}>{pending ? "Working…" : submit}</button>
    </form>
  );
}
