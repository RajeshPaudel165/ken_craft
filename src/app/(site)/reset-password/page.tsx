import Link from "next/link";
import { ResetForm } from "@/components/ResetForm";
import { Container } from "@/components/ui";

export const metadata = { title: "Choose a new password | KenCraft" };

export default function ResetPasswordPage() {
  return (
    <Container className="max-w-md pt-20">
      <h1 className="text-4xl font-bold tracking-tight">Choose a new password.</h1>
      <ResetForm />
      <p className="mt-5 text-xs"><Link href="/sign-in" className="text-accent">Go to sign in ›</Link></p>
    </Container>
  );
}
