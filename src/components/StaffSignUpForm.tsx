"use client";

import { useActionState } from "react";
import { signUpAction, type SignUpState } from "@/app/admin/actions";
import { btnPrimary, Field } from "./ui";

export function StaffSignUpForm() {
  const [state, action, pending] = useActionState<SignUpState, FormData>(signUpAction, {});

  if (state.sent) {
    return (
      <p role="status" className="mt-6 rounded-xl bg-[#dff5e3] p-3 text-xs text-[#17622b]">
        Request received. Once a manager approves it, sign in with the email and password you chose.
      </p>
    );
  }

  return (
    <form action={action} className="mt-6 space-y-4">
      <Field label="Full name" name="name" required autoComplete="name" />
      <Field label="Work email" name="email" type="email" required autoComplete="username" />
      <Field label="Password" name="password" type="password" required autoComplete="new-password" hint="At least 10 characters." />
      <Field label="Repeat password" name="confirm" type="password" required autoComplete="new-password" />

      {state.error && (
        <p role="alert" className="rounded-xl bg-[#fde4e1] p-3 text-xs text-[#9b2c1f]">
          {state.error}
        </p>
      )}

      <button disabled={pending} className={`${btnPrimary} w-full`}>
        {pending ? "Sending…" : "Request access"}
      </button>
    </form>
  );
}
