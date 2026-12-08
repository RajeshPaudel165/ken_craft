"use server";

import { and, eq, inArray, sql } from "drizzle-orm";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { address, cart, cartItem, orderItem, orders, product, variant } from "@/db/schema";
import { requireApprovedBuyer } from "@/lib/auth/buyer";
import { ORDER_MINIMUM } from "@/lib/products";

// Every action checks the session itself. Quantities and SKUs from the browser are
// validated; prices are always read from the database.

const qty = z.number().int().min(0).max(10_000);

async function cartIdFor(buyerUserId: string): Promise<string> {
  const [row] = await db
    .insert(cart)
    .values({ buyerUserId })
    .onConflictDoUpdate({ target: cart.buyerUserId, set: { updatedAt: sql`now()` } })
    .returning({ id: cart.id });
  return row.id;
}

const addSchema = z.array(z.object({ sku: z.string().min(1).max(64), qty })).min(1).max(200);

export async function addToCart(input: { sku: string; qty: number }[]): Promise<{ ok: boolean; error?: string }> {
  const { buyer } = await requireApprovedBuyer();
  const parsed = addSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Check the quantities and try again." };
  const lines = parsed.data.filter((l) => l.qty > 0);
  if (lines.length === 0) return { ok: true };

  const found = await db
    .select({ id: variant.id, sku: variant.sku })
    .from(variant)
    .innerJoin(product, eq(variant.productId, product.id))
    .where(and(inArray(variant.sku, lines.map((l) => l.sku)), eq(variant.active, true), eq(product.status, "published")));
  if (found.length !== new Set(lines.map((l) => l.sku)).size) return { ok: false, error: "One of these items is no longer available." };

  const cartId = await cartIdFor(buyer.userId);
  for (const l of lines) {
    const variantId = found.find((f) => f.sku === l.sku)!.id;
    await db
      .insert(cartItem)
      .values({ cartId, variantId, qty: l.qty })
      .onConflictDoUpdate({ target: [cartItem.cartId, cartItem.variantId], set: { qty: sql`${cartItem.qty} + ${l.qty}` } });
  }
  refresh();
  return { ok: true };
}

// Quantity 0 removes the line.
export async function setCartQty(sku: string, newQty: number): Promise<void> {
  const { buyer } = await requireApprovedBuyer();
  const n = qty.safeParse(newQty);
  if (!n.success) return;
  const cartId = await cartIdFor(buyer.userId);
  const [v] = await db.select({ id: variant.id }).from(variant).where(eq(variant.sku, sku)).limit(1);
  if (!v) return;
  const where = and(eq(cartItem.cartId, cartId), eq(cartItem.variantId, v.id));
  if (n.data === 0) await db.delete(cartItem).where(where);
  else await db.update(cartItem).set({ qty: n.data }).where(where);
  refresh();
}

export type CheckoutState = { error?: string };

const checkoutSchema = z.object({
  addressId: z.string().uuid(),
  terms: z.enum(["net30", "net45", "cod"]),
  po: z.string().trim().max(60).optional(),
  notes: z.string().trim().max(1000).optional(),
});

export async function placeOrder(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  const { buyer } = await requireApprovedBuyer();
  const parsed = checkoutSchema.safeParse({
    addressId: formData.get("addressId"),
    terms: formData.get("terms"),
    po: formData.get("po") || undefined,
    notes: formData.get("notes") || undefined,
  });
  if (!parsed.success) return { error: "Choose a ship-to address and payment terms." };
  const { addressId, terms, po, notes } = parsed.data;
  if (!buyer.terms.includes(terms)) return { error: "Those payment terms are not available on your account." };

  const result = await db.transaction(async (tx) => {
    const [ship] = await tx
      .select()
      .from(address)
      .where(and(eq(address.id, addressId), eq(address.buyerAccountId, buyer.accountId)))
      .limit(1);
    if (!ship) return { error: "Choose a ship-to address." };

    // Lock the cart so a double-click can't place the same order twice.
    const [c] = await tx.select({ id: cart.id }).from(cart).where(eq(cart.buyerUserId, buyer.userId)).for("update").limit(1);
    if (!c) return { error: "Your cart is empty." };
    const lines = await tx
      .select({
        variantId: variant.id,
        sku: variant.sku,
        name: product.name,
        price: variant.wholesalePrice,
        active: variant.active,
        status: product.status,
        qty: cartItem.qty,
      })
      .from(cartItem)
      .innerJoin(variant, eq(cartItem.variantId, variant.id))
      .innerJoin(product, eq(variant.productId, product.id))
      .where(eq(cartItem.cartId, c.id));
    if (lines.length === 0) return { error: "Your cart is empty." };
    if (lines.some((l) => !l.active || l.status !== "published")) {
      return { error: "Something in your cart is no longer available. Remove it and try again." };
    }

    // Money in cents to avoid float drift, stored back as numeric(12,2).
    const cents = lines.reduce((s, l) => s + Math.round(Number(l.price) * 100) * l.qty, 0);
    if (cents < ORDER_MINIMUM * 100) return { error: `The order minimum is $${ORDER_MINIMUM}.` };

    const [order] = await tx
      .insert(orders)
      .values({
        buyerAccountId: buyer.accountId,
        placedBy: buyer.userId,
        paymentTerm: terms,
        shipTo: {
          line1: ship.line1,
          line2: ship.line2,
          city: ship.city,
          state: ship.state,
          postalCode: ship.postalCode,
          country: ship.country,
        },
        subtotal: (cents / 100).toFixed(2),
        poNumber: po ?? null,
        notes: notes ?? null,
      })
      .returning({ id: orders.id, number: orders.orderNumber });
    await tx.insert(orderItem).values(
      lines.map((l) => ({
        orderId: order.id,
        variantId: l.variantId,
        skuSnapshot: l.sku,
        nameSnapshot: l.name,
        unitPriceSnapshot: l.price,
        qty: l.qty,
      })),
    );
    await tx.delete(cartItem).where(eq(cartItem.cartId, c.id));
    return { number: order.number };
  });

  if ("error" in result) return { error: result.error };
  redirect(`/checkout/confirmation?order=${result.number}`);
}

const addressSchema = z.object({
  line1: z.string().trim().min(1).max(200),
  line2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(1).max(100),
  state: z.string().trim().min(1).max(100),
  postalCode: z.string().trim().min(1).max(20),
});

export async function addAddress(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  const { buyer } = await requireApprovedBuyer();
  const parsed = addressSchema.safeParse({
    line1: formData.get("line1"),
    line2: formData.get("line2") || undefined,
    city: formData.get("city"),
    state: formData.get("state"),
    postalCode: formData.get("zip"),
  });
  if (!parsed.success) return { error: "Fill in street, city, state and ZIP." };
  await db.insert(address).values({ buyerAccountId: buyer.accountId, ...parsed.data, line2: parsed.data.line2 ?? null });
  refresh();
  return {};
}
