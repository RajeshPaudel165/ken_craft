"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { recordAudit } from "@/lib/audit";
import { requireSection } from "@/lib/auth/guard";
import { sendOrderShipped } from "@/lib/order-emails";
import { cancelOrder, markPrinted, markShipped } from "@/lib/orders";

const orderNumber = z.coerce.number().int().positive();

export async function markPrintedAction(raw: unknown) {
  const session = await requireSection("orders");
  const number = orderNumber.safeParse(raw);
  if (!number.success) return;
  await markPrinted(number.data);
  await recordAudit(session, "printed order", "order", String(number.data), `#${number.data}`);
  refresh();
}

const shipSchema = z.object({
  number: orderNumber,
  carrier: z.string().trim().min(1).max(40),
  tracking: z.string().trim().min(4).max(60),
});

export async function markShippedAction(formData: FormData) {
  const session = await requireSection("orders");
  const parsed = shipSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return;
  const { number, carrier, tracking } = parsed.data;
  await markShipped(number, carrier, tracking);
  await recordAudit(session, "marked order shipped", "order", String(number), `#${number} (${carrier})`);
  await sendOrderShipped(number);
  refresh();
}

export async function cancelOrderAction(formData: FormData) {
  const session = await requireSection("orders");
  const number = orderNumber.safeParse(formData.get("number"));
  if (!number.success || formData.get("sure") !== "on") return;
  if (await cancelOrder(number.data)) await recordAudit(session, "cancelled order", "order", String(number.data), `#${number.data}`);
  refresh();
}
