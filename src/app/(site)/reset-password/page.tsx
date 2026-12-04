import { DemoForm } from "@/components/DemoForm";
import { btnPrimary, Container, Field } from "@/components/ui";

export const metadata = { title: "Choose a new password | KenCraft" };

export default function ResetPasswordPage() {
  return (
    <Container className="max-w-md pt-20">
      <h1 className="text-4xl font-bold tracking-tight">Choose a new password.</h1>
      <DemoForm next="/sign-in" className="mt-8 space-y-4">
        <Field label="New password" name="password" type="password" required autoComplete="new-password" hint="At least 12 characters." />
        <Field label="Confirm password" name="confirm" type="password" required autoComplete="new-password" />
        <button className={`${btnPrimary} w-full`}>Save password</button>
      </DemoForm>
    </Container>
  );
}
