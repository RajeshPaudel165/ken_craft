import Link from "next/link";
import { DemoForm } from "@/components/DemoForm";
import { btnPrimary, Container, Field } from "@/components/ui";

export const metadata = { title: "Sign in | KenCraft" };

export default function SignInPage() {
  return (
    <Container className="max-w-md pt-20">
      <h1 className="text-4xl font-bold tracking-tight">Sign in.</h1>
      <p className="mt-2 text-sm text-muted">Wholesale accounts only. Prices open once your account is approved.</p>
      <DemoForm next="/catalog" className="mt-8 space-y-4">
        <Field label="Email" name="email" type="email" required autoComplete="email" />
        <Field label="Password" name="password" type="password" required autoComplete="current-password" />
        <button className={`${btnPrimary} w-full`}>Sign in</button>
      </DemoForm>
      <p className="mt-5 flex justify-between text-xs">
        <Link href="/forgot-password" className="text-accent">Forgot password?</Link>
        <Link href="/apply" className="text-accent">Apply for wholesale ›</Link>
      </p>
    </Container>
  );
}
