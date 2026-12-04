import Link from "next/link";
import { btnDark, Container } from "@/components/ui";

export const metadata = { title: "Application received | KenCraft" };

export default function SubmittedPage() {
  return (
    <Container className="max-w-xl pt-24 text-center">
      <p className="serif-italic text-6xl text-accent">Thank you.</p>
      <h1 className="mt-4 text-2xl font-bold">We received your application.</h1>
      <p className="mt-3 text-sm text-muted">
        Our team will review your resale certificate and email you when your account is approved. This usually takes one business day.
      </p>
      <Link href="/" className={`${btnDark} mt-8`}>Back to home</Link>
    </Container>
  );
}
