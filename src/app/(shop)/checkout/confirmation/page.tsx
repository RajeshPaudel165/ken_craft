import Link from "next/link";
import { notFound } from "next/navigation";
import { btnDark, btnGhost, Container } from "@/components/ui";
import { requireApprovedBuyer } from "@/lib/auth/buyer";
import { getBuyerOrder } from "@/lib/data/orders";

export const metadata = { title: "Order received | KenCraft" };

export default async function ConfirmationPage({ searchParams }: PageProps<"/checkout/confirmation">) {
  const { buyer } = await requireApprovedBuyer();
  const n = Number((await searchParams).order);
  const order = Number.isSafeInteger(n) && n > 0 ? await getBuyerOrder(buyer.accountId, n) : undefined;
  if (!order) notFound();
  return (
    <Container className="max-w-xl pt-24 text-center">
      <p className="serif-italic text-6xl text-accent">Thank you.</p>
      <h1 className="mt-4 text-2xl font-bold">Order #{order.number} received.</h1>
      <p className="mt-3 text-sm text-muted">
        Our team will review your order and follow up on shipping and payment.
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href={`/account/orders/${order.number}`} className={btnDark}>View order</Link>
        <Link href="/catalog" className={btnGhost}>Keep shopping</Link>
      </div>
    </Container>
  );
}
