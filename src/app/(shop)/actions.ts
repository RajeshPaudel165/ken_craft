"use server";

import { cookies } from "next/headers";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { BUYER_COOKIE, BUYER_HOURS, signBuyer } from "@/lib/auth/session";
import { hashPassword, passwordMatches } from "@/lib/auth/staff";
import { requireBuyer } from "@/lib/buyer-auth";
import { passwordHashOf, setPassword } from "@/lib/buyer-passwords";
import { tooMany } from "@/lib/throttle";
import { CART_COOKIE, setCartCookie } from "@/lib/buyer-cookie";
import { endSessions, paymentTerms, saveSettings } from "@/lib/buyers";
import { skuLookup } from "@/lib/catalog";
import { parseSkuList } from "@/lib/customer";
import { setSaved } from "@/lib/favorites";
import { addMessage } from "@/lib/messages";
import { sendOrderPlaced } from "@/lib/order-emails";
import { addAddress, addToCart, cancelOwnOrder, clearCart, findOrder, getCart, makeDefaultAddress, placeOrder, removeAddress, setCartQty, updateAddress } from "@/lib/orders";

// Server actions can be called directly, so every one requires an approved customer
// and only ever touches that customer's own cart, orders and addresses.

const sku = z.string().min(1).max(80);

async function syncCount(userId: string) {
  setCartCookie(await cookies(), (await getCart(userId)).length);
}

export async function addToCartAction(items: unknown): Promise<{ error?: string }> {
  const buyer = await requireBuyer();
  const parsed = z.array(z.object({ sku, qty: z.number().int().min(1).max(10_000) })).min(1).max(100).safeParse(items);
  if (!parsed.success) return { error: "Enter a whole quantity for at least one item." };
  const added = await addToCart(buyer.userId, parsed.data);
  await syncCount(buyer.userId);
  return added ? {} : { error: "That item is out of stock or no longer available." };
}

export async function setCartQtyAction(rawSku: unknown, rawQty: unknown) {
  const buyer = await requireBuyer();
  const parsed = z.object({ sku, qty: z.number().int().min(0).max(10_000) }).safeParse({ sku: rawSku, qty: rawQty });
  if (parsed.success) await setCartQty(buyer.userId, parsed.data.sku, parsed.data.qty);
  await syncCount(buyer.userId);
  refresh();
}

const orderSchema = z.object({
  term: z.enum(["net30", "net45", "cod"]),
  addressId: z.string().uuid(),
  po: z.string().trim().max(60).optional(),
  notes: z.string().trim().max(1000).optional(),
});

export async function placeOrderAction(formData: FormData): Promise<{ number?: number; error?: string }> {
  const buyer = await requireBuyer();
  const parsed = orderSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "Choose a shipping address and payment terms." };
  const { term, addressId, po, notes } = parsed.data;
  const result = await placeOrder({ userId: buyer.userId, term, addressId, poNumber: po || undefined, notes: notes || undefined });
  if ("number" in result) {
    await syncCount(buyer.userId);
    // Sent after the reply, so a slow email service never holds up or undoes the order.
    after(() => sendOrderPlaced(result.number));
  }
  return result;
}

const addressSchema = z.object({
  line1: z.string().trim().min(1).max(200),
  city: z.string().trim().min(1).max(120),
  state: z.string().trim().min(1).max(120),
  zip: z.string().trim().min(1).max(20),
});

export async function addAddressAction(formData: FormData): Promise<{ error?: string }> {
  const buyer = await requireBuyer();
  const parsed = addressSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "Fill in every address field." };
  const { zip, ...a } = parsed.data;
  if (!(await addAddress(buyer.accountId, { ...a, postalCode: zip }))) return { error: "You have reached the address limit." };
  refresh();
  return {};
}

export async function updateAddressAction(formData: FormData): Promise<{ ok?: boolean; message?: string }> {
  const buyer = await requireBuyer();
  const id = z.string().uuid().safeParse(formData.get("id"));
  const parsed = addressSchema.safeParse(Object.fromEntries(formData));
  if (!id.success || !parsed.success) return { message: "Fill in every address field." };
  const { zip, ...a } = parsed.data;
  await updateAddress(buyer.accountId, id.data, { ...a, postalCode: zip });
  refresh();
  return { ok: true, message: "Address saved." };
}

export async function addressChoiceAction(formData: FormData) {
  const buyer = await requireBuyer();
  const parsed = z.object({ id: z.string().uuid(), what: z.enum(["default", "remove"]) }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return;
  await (parsed.data.what === "remove" ? removeAddress : makeDefaultAddress)(buyer.accountId, parsed.data.id);
  refresh();
}

// Puts a past order's items back in the cart at today's prices.
export async function reorderAction(number: unknown): Promise<{ added: number; missing: number }> {
  const buyer = await requireBuyer();
  const order = await findOrder(String(number), buyer.accountId);
  if (!order) return { added: 0, missing: 0 };
  const added = await addToCart(buyer.userId, order.lines.map((l) => ({ sku: l.sku, qty: l.qty })));
  await syncCount(buyer.userId);
  return { added, missing: order.lines.length - added };
}

export async function changePasswordAction(formData: FormData): Promise<{ ok?: boolean; message?: string }> {
  const buyer = await requireBuyer();
  const parsed = z
    .object({ current: z.string().min(1).max(200), password: z.string().min(12, "Use a password of at least 12 characters.").max(200), confirm: z.string() })
    .refine((d) => d.password === d.confirm, { message: "The passwords don't match." })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { message: parsed.error.issues[0].message };
  if (await tooMany(`change-password|${buyer.userId}`)) return { message: "Too many attempts. Try again in 15 minutes." };
  if (!passwordMatches(parsed.data.current, await passwordHashOf(buyer.userId))) return { message: "Your current password is not right." };

  await setPassword(buyer.userId, hashPassword(parsed.data.password));
  // Other devices are signed out; this one gets a new session.
  const now = Math.floor(Date.now() / 1000);
  const token = await signBuyer({ userId: buyer.userId, since: now, exp: now + BUYER_HOURS * 3600 });
  if (token) {
    (await cookies()).set(BUYER_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: BUYER_HOURS * 3600,
    });
  }
  return { ok: true, message: "Password changed. Other devices have been signed out." };
}

type Answer = { ok?: boolean; message?: string };

const orderNo = z.coerce.number().int().positive();

export async function cancelMyOrderAction(formData: FormData) {
  const buyer = await requireBuyer();
  const number = orderNo.safeParse(formData.get("number"));
  if (!number.success || formData.get("sure") !== "on") return;
  if (await cancelOwnOrder(number.data, buyer.accountId)) {
    // So staff hear about it without watching the order list.
    await addMessage({ kind: "contact", name: buyer.company, email: buyer.email, body: `Cancelled order #${number.data}.` });
  }
  refresh();
}

export async function orderQuestionAction(formData: FormData): Promise<Answer> {
  const buyer = await requireBuyer();
  const parsed = z.object({ number: orderNo, message: z.string().trim().min(1).max(2000) }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { message: "Write your question first." };
  const order = await findOrder(String(parsed.data.number), buyer.accountId);
  if (!order) return { message: "That order was not found." };
  if (await tooMany(`order-question|${buyer.userId}`)) return { message: "Too many messages. Try again in 15 minutes." };
  const sent = await addMessage({ kind: "contact", name: buyer.company, email: buyer.email, body: `About order #${order.number}: ${parsed.data.message}` });
  return sent ? { ok: true, message: "Sent. Our team will contact you." } : { message: "Could not send. Please call us." };
}

export async function quickOrderAction(formData: FormData): Promise<Answer> {
  const buyer = await requireBuyer();
  const { items, bad } = parseSkuList(String(formData.get("list") ?? "").slice(0, 5000));
  const find = await skuLookup();
  const soldOut: string[] = [];
  const known = items.flatMap((i) => {
    const sku = find(i.sku) ? i.sku : i.sku.toUpperCase();
    if (find(sku)?.variant.stock === "out") {
      soldOut.push(sku);
      return [];
    }
    if (find(sku)) return [{ sku, qty: i.qty }];
    bad.push(i.sku);
    return [];
  });
  if (known.length) await addToCart(buyer.userId, known);
  await syncCount(buyer.userId);
  refresh();
  const missed = (bad.length ? ` Not found: ${bad.join(", ")}.` : "") + (soldOut.length ? ` Out of stock: ${soldOut.join(", ")}.` : "");
  if (!known.length) return { message: `Nothing was added.${missed}` };
  return { ok: true, message: `Added ${known.length} ${known.length === 1 ? "item" : "items"}.${missed}` };
}

export async function clearCartAction(formData: FormData) {
  const buyer = await requireBuyer();
  if (formData.get("sure") === "on") await clearCart(buyer.userId);
  await syncCount(buyer.userId);
  refresh();
}

export async function setSavedAction(style: unknown, saved: unknown) {
  const buyer = await requireBuyer();
  const parsed = z.object({ style: z.string().min(1).max(40), saved: z.boolean() }).safeParse({ style, saved });
  if (parsed.success) await setSaved(buyer.userId, parsed.data.style, parsed.data.saved);
  refresh();
}

export async function saveSettingsAction(formData: FormData): Promise<Answer> {
  const buyer = await requireBuyer();
  const parsed = z
    .object({
      name: z.string().trim().min(2, "Enter your name.").max(120),
      phone: z.string().trim().min(5, "Enter a phone number.").max(40),
      defaultTerm: z.enum(["net30", "net45", "cod", ""]),
      notifyShipping: z.string().optional(),
      mailingList: z.string().optional(),
    })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { message: parsed.error.issues[0].message };
  const d = parsed.data;
  const term = d.defaultTerm && buyer.terms.includes(paymentTerms[d.defaultTerm]) ? d.defaultTerm : null;
  await saveSettings(buyer, { name: d.name, phone: d.phone, defaultTerm: term, notifyShipping: d.notifyShipping === "on", mailingList: d.mailingList === "on" });
  refresh();
  return { ok: true, message: "Settings saved." };
}

export async function signOutEverywhereAction() {
  const buyer = await requireBuyer();
  await endSessions(buyer.userId);
  const jar = await cookies();
  jar.delete(BUYER_COOKIE);
  jar.delete(CART_COOKIE);
  redirect("/sign-in");
}
