import Link from "next/link";
import { btnDark, btnGhost, Container } from "@/components/ui";

export const metadata = { title: "Order received | KenCraft" };

export default function ConfirmationPage() {
  return (
    <Container className="max-w-xl pt-24 text-center">
      <p className="serif-italic text-6xl text-accent">Thank you.</p>
      <h1 className="mt-4 text-2xl font-bold">Order #10043 received.</h1>
      <p className="mt-3 text-sm text-muted">
        We emailed you a confirmation. Our team will review your order and follow up on shipping and payment.
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/account/orders/10042" className={btnDark}>View order</Link>
        <Link href="/catalog" className={btnGhost}>Keep shopping</Link>
      </div>
    </Container>
  );
}
