"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { recordAudit } from "@/lib/audit";
import { requireSection } from "@/lib/auth/guard";
import { sendOrderShipped } from "@/lib/order-emails";
import { cancelOrder, changeOrder, markPrinted, markShipped, setStaffNote } from "@/lib/orders";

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
  const reason = String(formData.get("reason") ?? "").trim().slice(0, 500);
  if (await cancelOrder(number.data, reason)) await recordAudit(session, "cancelled order", "order", String(number.data), `#${number.data}`);
  refresh();
}

export async function staffNoteAction(formData: FormData): Promise<{ ok?: boolean; message?: string }> {
  const session = await requireSection("orders");
  const parsed = z.object({ number: orderNumber, staffNote: z.string().trim().max(500) }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { message: "Keep the message under 500 characters." };
  await setStaffNote(parsed.data.number, parsed.data.staffNote);
  await recordAudit(session, "wrote a message on an order", "order", String(parsed.data.number), `#${parsed.data.number}`);
  refresh();
  return { ok: true, message: parsed.data.staffNote ? "Saved. The customer sees it on their order." : "Message removed." };
}

export async function changeOrderAction(formData: FormData): Promise<{ ok?: boolean; message?: string }> {
  const session = await requireSection("orders");
  const parsed = z.object({ number: orderNumber, why: z.string().trim().min(3).max(500) }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { message: "Say why, so the customer understands the change." };
  const quantities = new Map<string, number>();
  for (const [name, value] of formData) {
    if (!name.startsWith("qty:")) continue;
    const qty = z.coerce.number().int().min(0).max(10_000).safeParse(value);
    if (!qty.success || String(value).trim() === "") return { message: "Use whole quantities. Enter 0 to remove an item." };
    quantities.set(name.slice(4), qty.data);
  }
  const result = await changeOrder(parsed.data.number, quantities, parsed.data.why);
  if ("error" in result) return { message: result.error };
  await recordAudit(session, "changed order quantities", "order", String(parsed.data.number), `#${parsed.data.number}: ${result.changes}`.slice(0, 200));
  refresh();
  return { ok: true, message: "Order updated. Print it again if you already printed it." };
}
