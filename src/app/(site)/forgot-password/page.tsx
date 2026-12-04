import Link from "next/link";
import { DemoForm } from "@/components/DemoForm";
import { btnPrimary, Container, Field } from "@/components/ui";

export const metadata = { title: "Reset password | KenCraft" };

export default function ForgotPasswordPage() {
  return (
    <Container className="max-w-md pt-20">
      <h1 className="text-4xl font-bold tracking-tight">Reset your password.</h1>
      <p className="mt-2 text-sm text-muted">
        Enter your email. If an account exists, we will send a link that works once and expires within an hour.
      </p>
      <DemoForm next="/reset-password" className="mt-8 space-y-4">
        <Field label="Email" name="email" type="email" required autoComplete="email" />
        <button className={`${btnPrimary} w-full`}>Send reset link</button>
      </DemoForm>
      <p className="mt-5 text-xs"><Link href="/sign-in" className="text-accent">‹ Back to sign in</Link></p>
    </Container>
  );
}
