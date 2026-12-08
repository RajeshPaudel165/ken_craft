import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderDocument } from "@/components/OrderDocument";
import { PrintCopyButton } from "@/components/PrintCopyButton";
import { requireBuyer } from "@/lib/buyer-auth";
import { findOrder } from "@/lib/orders";

export default async function MyInvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const buyer = await requireBuyer();
  const { id } = await params;
  // Scoped to this customer's business.
  const order = await findOrder(id, buyer.accountId);
  if (!order || order.status === "Cancelled") notFound();
  return (
    <div className="max-w-3xl print:max-w-none">
      <div className="flex items-center justify-between print:hidden">
        <Link href={`/account/orders/${order.number}`} className="text-xs text-accent">‹ Order #{order.number}</Link>
        <PrintCopyButton />
      </div>
      <OrderDocument order={order} kind="invoice" />
    </div>
  );
}
