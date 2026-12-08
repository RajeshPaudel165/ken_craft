// Order reads. Server only. Callers pass the buyer account from the session, so a
// buyer can only ever see their own company's orders.
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { address, orderItem, orders } from "@/db/schema";
import type { TermCode } from "@/lib/products";

export type OrderSummary = {
  id: string;
  number: number;
  date: string;
  terms: TermCode;
  status: string;
  subtotal: number;
  lines: { sku: string; name: string; qty: number; price: number }[];
  shipTo: (typeof orders.$inferSelect)["shipTo"];
  poNumber: string | null;
  notes: string | null;
};

const statusLabel: Record<string, string> = {
  submitted: "Submitted",
  acknowledged: "Acknowledged",
  printed: "Printed",
  cancelled: "Cancelled",
};

export async function getBuyerOrders(buyerAccountId: string, number?: number): Promise<OrderSummary[]> {
  const head = await db
    .select()
    .from(orders)
    .where(and(eq(orders.buyerAccountId, buyerAccountId), number === undefined ? undefined : eq(orders.orderNumber, number)))
    .orderBy(desc(orders.createdAt));
  if (head.length === 0) return [];
  const items = await db
    .select()
    .from(orderItem)
    .where(inArray(orderItem.orderId, head.map((o) => o.id)))
    .orderBy(asc(orderItem.skuSnapshot));
  return head.map((o) => ({
    id: o.id,
    number: o.orderNumber,
    date: o.createdAt.toISOString().slice(0, 10),
    terms: o.paymentTerm,
    status: statusLabel[o.status] ?? o.status,
    subtotal: Number(o.subtotal),
    shipTo: o.shipTo,
    poNumber: o.poNumber,
    notes: o.notes,
    lines: items
      .filter((i) => i.orderId === o.id)
      .map((i) => ({ sku: i.skuSnapshot, name: i.nameSnapshot, qty: i.qty, price: Number(i.unitPriceSnapshot) })),
  }));
}

export async function getBuyerOrder(buyerAccountId: string, number: number) {
  const [o] = await getBuyerOrders(buyerAccountId, number);
  return o;
}

export async function getAddresses(buyerAccountId: string) {
  return db
    .select()
    .from(address)
    .where(eq(address.buyerAccountId, buyerAccountId))
    .orderBy(desc(address.isDefault), asc(address.label));
}
