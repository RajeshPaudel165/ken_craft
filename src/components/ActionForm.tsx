"use client";

import { useActionState, type ReactNode } from "react";

type State = { error?: string };

// A form bound to a server action that may return { error }. The error shows above
// the submit area; success is a redirect from the action.
export function ActionForm({
  action,
  children,
  className,
}: {
  action: (prev: State, formData: FormData) => Promise<State>;
  children: ReactNode;
  className?: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className={className} aria-busy={pending}>
      {state.error && (
        <p role="alert" className="rounded-2xl bg-[#fff4d6] p-4 text-sm text-[#7a5a00] lg:col-span-full">{state.error}</p>
      )}
      {children}
    </form>
  );
}
