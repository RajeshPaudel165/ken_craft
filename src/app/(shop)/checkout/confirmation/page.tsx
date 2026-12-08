import Link from "next/link";
import { redirect } from "next/navigation";
import { btnDark, btnGhost, Container, money } from "@/components/ui";
import { requireBuyer } from "@/lib/buyer-auth";
import { findOrder } from "@/lib/orders";

export const metadata = { title: "Order received | KenCraft" };

export default async function ConfirmationPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const buyer = await requireBuyer();
  const { order: number = "" } = await searchParams;
  const order = await findOrder(String(number), buyer.accountId);
  if (!order) redirect("/account/orders");
  // Only promise an email when the server is able to send one.
  const mail = !!(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);

  return (
    <Container className="max-w-xl pt-24 text-center">
      <p className="serif-italic text-6xl text-accent">Thank you.</p>
      <h1 className="mt-4 text-2xl font-bold">Order #{order.number} has been placed.</h1>
      <p className="mt-3 inline-block rounded-2xl bg-surface px-5 py-3 text-sm">
        Tracking ID <span className="font-mono font-semibold">{order.trackingId}</span>
      </p>
      <p className="mt-4 text-sm text-muted">
        Total {money(order.total)}, {order.term}. {mail ? `A confirmation is on its way to ${order.email}. ` : ""}
        Our team will follow up on shipping and payment.
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href={`/account/orders/${order.number}`} className={btnDark}>View order</Link>
        <Link href="/catalog" className={btnGhost}>Keep shopping</Link>
      </div>
    </Container>
  );
}
