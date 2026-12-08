"use client";

import { resetPasswordAction } from "@/app/(site)/public-actions";
import { ActionForm } from "./ActionForm";
import { btnPrimary, Field } from "./ui";

export function ResetForm() {
  return (
    <ActionForm
      action={resetPasswordAction}
      submit="Save password"
      className="mt-8 space-y-4"
      buttonClass={`${btnPrimary} w-full`}
      replaceOnSuccess
      // The token is after the # in the link, so it is never sent in an address or logged.
      prepare={(data) => data.set("token", window.location.hash.slice(1))}
    >
      <Field label="New password" name="password" type="password" required autoComplete="new-password" hint="At least 12 characters." />
      <Field label="Confirm password" name="confirm" type="password" required autoComplete="new-password" />
    </ActionForm>
  );
}
