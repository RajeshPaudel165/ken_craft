import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderDocument } from "@/components/OrderDocument";
import { PrintCopyButton } from "@/components/PrintCopyButton";
import { requireSection } from "@/lib/auth/guard";
import { findOrder } from "@/lib/orders";

export default async function PackingSlipPage({ params }: { params: Promise<{ id: string }> }) {
  await requireSection("orders");
  const { id } = await params;
  const order = await findOrder(id);
  if (!order || order.status === "Cancelled") notFound();
  return (
    <div className="max-w-3xl print:max-w-none">
      <div className="flex items-center justify-between print:hidden">
        <Link href={`/admin/orders/${order.number}`} className="text-xs text-accent">‹ Order #{order.number}</Link>
        <PrintCopyButton />
      </div>
      <OrderDocument order={order} kind="packing" />
    </div>
  );
}
