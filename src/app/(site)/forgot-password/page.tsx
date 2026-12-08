import Link from "next/link";
import { requestResetAction } from "@/app/(site)/public-actions";
import { ActionForm } from "@/components/ActionForm";
import { btnPrimary, Container, Field } from "@/components/ui";

export const metadata = { title: "Reset password | KenCraft" };

export default function ForgotPasswordPage() {
  return (
    <Container className="max-w-md pt-20">
      <h1 className="text-4xl font-bold tracking-tight">Reset your password.</h1>
      <p className="mt-2 text-sm text-muted">
        Enter your account email. Our team will contact you with a link that works once and expires after 24 hours.
      </p>
      <ActionForm action={requestResetAction} submit="Ask for a reset link" className="mt-8 space-y-4" buttonClass={`${btnPrimary} w-full`} replaceOnSuccess>
        <Field label="Email" name="email" type="email" required autoComplete="email" />
      </ActionForm>
      <p className="mt-5 text-xs"><Link href="/sign-in" className="text-accent">‹ Back to sign in</Link></p>
    </Container>
  );
}
