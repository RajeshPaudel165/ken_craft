import { changePasswordAction } from "@/app/(shop)/actions";
import { ActionForm } from "@/components/ActionForm";
import { Field } from "@/components/ui";
import { requireBuyer } from "@/lib/buyer-auth";

export const metadata = { title: "Password | KenCraft" };

export default async function PasswordPage() {
  await requireBuyer();
  return (
    <ActionForm action={changePasswordAction} submit="Change password" className="max-w-md space-y-4 rounded-3xl border border-hairline p-7">
      <Field label="Current password" name="current" type="password" required autoComplete="current-password" />
      <Field label="New password" name="password" type="password" required autoComplete="new-password" hint="At least 12 characters." />
      <Field label="Confirm new password" name="confirm" type="password" required autoComplete="new-password" />
    </ActionForm>
  );
}
