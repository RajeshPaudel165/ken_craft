"use client";

import { useActionState } from "react";
import { signInAction, type SignInState } from "@/app/admin/actions";
import { btnPrimary, Field } from "./ui";

export function StaffSignInForm({ next, configured }: { next: string; configured: boolean }) {
  const [state, action, pending] = useActionState<SignInState, FormData>(signInAction, {});

  return (
    <form action={action} className="mt-6 space-y-4">
      <input type="hidden" name="next" value={next} />
      <Field label="Email" name="email" type="email" required autoComplete="username" />
      <Field label="Password" name="password" type="password" required autoComplete="current-password" />

      {!configured && (
        <p role="status" className="rounded-xl bg-[#fff4d6] p-3 text-xs text-[#7a5a00]">
          Staff sign-in is not set up on this server yet.{" "}
          {process.env.NODE_ENV !== "production"
            ? "Run npm run staff:setup in the project folder to create the first staff account."
            : "Add STAFF_USERS and SESSION_SECRET in the hosting environment settings."}
        </p>
      )}
      {state.error && (
        <p role="alert" className="rounded-xl bg-[#fde4e1] p-3 text-xs text-[#9b2c1f]">
          {state.error}
        </p>
      )}

      <button disabled={pending} className={`${btnPrimary} w-full`}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
