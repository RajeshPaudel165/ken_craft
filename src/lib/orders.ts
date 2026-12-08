// Server only. Cart, orders and addresses for signed-in customers, stored in the database.
// Prices are always read from the server's catalog, never from anything the browser sends.
import { randomInt } from "node:crypto";
import { and, asc, desc, eq, inArray, isNull, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import { address, buyerAccount, buyerUser, cart, cartItem, orderItem, orders, product, variant } from "@/db/schema";
import { paymentTerms, type Term } from "./buyers";
import { skuLookup } from "./catalog";
import { ORDER_MINIMUM } from "./mock";

export type CartLine = { sku: string; name: string; detail: string; qty: number; price: number; image?: string };

const MAX_QTY = 10_000;

// Random and unguessable, without look-alike characters (0/O, 1/I).
function newTrackingId() {
  const letters = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  return `KC-${Array.from({ length: 10 }, () => letters[randomInt(letters.length)]).join("")}`;
}

type Lookup = Awaited<ReturnType<typeof skuLookup>>;

// Cart and order rows point at the variant table. Admin products are already there; a
// sample product is copied the first time it is put in a cart.
async function variantId(find: Lookup, sku: string): Promise<string | null> {
  const found = find(sku);
  if (!found) return null;
  const { product: p, variant: v } = found;
  const [existing] = await db.select({ id: variant.id }).from(variant).where(eq(variant.sku, sku));
  if (existing) return existing.id;

  const [row] = await db
    .insert(product)
    .values({ styleNumber: p.style, name: p.name, description: p.description, status: "published" })
    .onConflictDoUpdate({ target: product.styleNumber, set: { name: p.name } })
    .returning({ id: product.id });
  const price = v.price.toFixed(2);
  const [saved] = await db
    .insert(variant)
    .values({ productId: row.id, sku: v.sku, size: v.size, stone: v.stone, finish: v.finish, wholesalePrice: price })
    .onConflictDoUpdate({ target: variant.sku, set: { wholesalePrice: price } })
    .returning({ id: variant.id });
  return saved.id;
}

async function cartId(userId: string): Promise<string> {
  const [row] = await db
    .insert(cart)
    .values({ buyerUserId: userId })
    .onConflictDoUpdate({ target: cart.buyerUserId, set: { updatedAt: new Date() } })
    .returning({ id: cart.id });
  return row.id;
}

// A line whose product has left the catalog is dropped from view and from the order.
function toLine(find: Lookup, sku: string, qty: number): CartLine[] {
  const found = find(sku);
  if (!found) return [];
  const { product: p, variant: v } = found;
  const detail = [v.size && `Size ${v.size}`, v.stone, v.finish].filter(Boolean).join(" · ");
  return [{ sku, name: p.name, detail, qty, price: v.price, image: p.images?.[0] }];
}

export async function getCart(userId: string): Promise<CartLine[]> {
  const rows = await db
    .select({ sku: variant.sku, qty: cartItem.qty })
    .from(cartItem)
    .innerJoin(cart, eq(cartItem.cartId, cart.id))
    .innerJoin(variant, eq(cartItem.variantId, variant.id))
    .where(eq(cart.buyerUserId, userId))
    .orderBy(asc(variant.sku));
  const find = await skuLookup();
  return rows.flatMap((r) => toLine(find, r.sku, r.qty));
}

export async function addToCart(userId: string, items: { sku: string; qty: number }[]) {
  const id = await cartId(userId);
  const find = await skuLookup();
  let added = 0;
  for (const item of items) {
    const v = await variantId(find, item.sku);
    if (!v) continue;
    added++;
    await db
      .insert(cartItem)
      .values({ cartId: id, variantId: v, qty: item.qty })
      .onConflictDoUpdate({
        target: [cartItem.cartId, cartItem.variantId],
        set: { qty: sql`least(${cartItem.qty} + ${item.qty}, ${MAX_QTY})` },
      });
  }
  return added;
}

// qty 0 removes the line.
export async function setCartQty(userId: string, sku: string, qty: number) {
  const id = await cartId(userId);
  const [v] = await db.select({ id: variant.id }).from(variant).where(eq(variant.sku, sku));
  if (!v) return;
  const line = and(eq(cartItem.cartId, id), eq(cartItem.variantId, v.id));
  if (qty <= 0) await db.delete(cartItem).where(line);
  else await db.update(cartItem).set({ qty: Math.min(qty, MAX_QTY) }).where(line);
}

export type OrderInput = { userId: string; term: Term; addressId: string; poNumber?: string; notes?: string };

class OrderProblem extends Error {}

export async function placeOrder(input: OrderInput): Promise<{ number: number } | { error: string }> {
  const find = await skuLookup();
  try {
    return await db.transaction(async (tx) => {
      // Status, terms and address are re-read here, so the order matches the account now.
      const [who] = await tx
        .select({ accountId: buyerAccount.id, status: buyerAccount.status, terms: buyerAccount.allowedTerms })
        .from(buyerUser)
        .innerJoin(buyerAccount, eq(buyerUser.buyerAccountId, buyerAccount.id))
        .where(eq(buyerUser.id, input.userId));
      if (who?.status !== "approved") throw new OrderProblem("This account cannot place orders.");
      if (!who.terms.includes(input.term)) throw new OrderProblem("That payment term is not approved for your account.");

      const [to] = await tx
        .select()
        .from(address)
        .where(and(eq(address.id, input.addressId), eq(address.buyerAccountId, who.accountId)));
      if (!to) throw new OrderProblem("Choose a shipping address.");

      // Emptying the cart first means a double click cannot create two orders.
      const [mine] = await tx.select({ id: cart.id }).from(cart).where(eq(cart.buyerUserId, input.userId));
      const taken = mine ? await tx.delete(cartItem).where(eq(cartItem.cartId, mine.id)).returning() : [];
      if (taken.length === 0) throw new OrderProblem("Your cart is empty.");

      const skus = await tx
        .select({ id: variant.id, sku: variant.sku })
        .from(variant)
        .where(inArray(variant.id, taken.map((t) => t.variantId)));
      const lines = taken.flatMap((t) => {
        const sku = skus.find((s) => s.id === t.variantId)!.sku;
        return toLine(find, sku, t.qty).map((line) => ({ ...line, variantId: t.variantId }));
      });
      const cents = lines.reduce((sum, l) => sum + Math.round(l.price * 100) * l.qty, 0);
      if (cents < ORDER_MINIMUM * 100) throw new OrderProblem(`The minimum order is $${ORDER_MINIMUM}.`);

      const [order] = await tx
        .insert(orders)
        .values({
          buyerAccountId: who.accountId,
          placedBy: input.userId,
          paymentTerm: input.term,
          shipTo: { line1: to.line1, line2: to.line2, city: to.city, state: to.state, postalCode: to.postalCode, country: to.country },
          subtotal: (cents / 100).toFixed(2),
          trackingId: newTrackingId(),
          poNumber: input.poNumber,
          notes: input.notes,
        })
        .returning({ id: orders.id, number: orders.orderNumber });
      await tx.insert(orderItem).values(
        lines.map((l) => ({
          orderId: order.id,
          variantId: l.variantId,
          skuSnapshot: l.sku,
          nameSnapshot: l.name,
          unitPriceSnapshot: l.price.toFixed(2),
          qty: l.qty,
        })),
      );
      return { number: order.number };
    });
  } catch (e) {
    // The transaction has rolled back, so the cart is untouched.
    if (e instanceof OrderProblem) return { error: e.message };
    throw e;
  }
}

const statusLabel = { submitted: "Submitted", acknowledged: "Acknowledged", printed: "Printed", cancelled: "Cancelled" } as const;

// Pass accountId for customer pages so one business can never read another's orders.
async function selectOrders(where: { accountId?: string; number?: number }) {
  const rows = await db
    .select({ order: orders, company: buyerAccount.companyName, contact: buyerUser.name, email: buyerUser.email, notifyShipping: buyerUser.notifyShipping })
    .from(orders)
    .innerJoin(buyerAccount, eq(orders.buyerAccountId, buyerAccount.id))
    .innerJoin(buyerUser, eq(orders.placedBy, buyerUser.id))
    .where(
      and(
        where.accountId ? eq(orders.buyerAccountId, where.accountId) : undefined,
        where.number ? eq(orders.orderNumber, where.number) : undefined,
      ),
    )
    .orderBy(desc(orders.createdAt));
  return rows.map(({ order, ...who }) => ({
    ...who,
    id: order.id,
    number: order.orderNumber,
    date: order.createdAt.toISOString().slice(0, 10),
    status: order.shippedAt && order.status !== "cancelled" ? ("Shipped" as const) : statusLabel[order.status],
    term: paymentTerms[order.paymentTerm],
    total: Number(order.subtotal),
    shipTo: order.shipTo,
    poNumber: order.poNumber,
    notes: order.notes,
    trackingId: order.trackingId,
    carrier: order.carrier,
    carrierTracking: order.carrierTracking,
    shippedOn: order.shippedAt?.toISOString().slice(0, 10),
    emailed: !!order.confirmationEmailedAt,
  }));
}

export const listOrders = (accountId?: string) => selectOrders({ accountId });

export async function findOrder(number: string, accountId?: string) {
  if (!/^\d{1,12}$/.test(number) || Number(number) < 1) return undefined;
  const [order] = await selectOrders({ number: Number(number), accountId });
  if (!order) return undefined;
  const items = await db.select().from(orderItem).where(eq(orderItem.orderId, order.id)).orderBy(asc(orderItem.skuSnapshot));
  return {
    ...order,
    lines: items.map((i) => ({ sku: i.skuSnapshot, name: i.nameSnapshot, qty: i.qty, price: Number(i.unitPriceSnapshot) })),
  };
}

// A cancelled order stays cancelled: neither printing nor shipping changes it.
const live = (number: number) => and(eq(orders.orderNumber, number), ne(orders.status, "cancelled"));

export async function markPrinted(number: number) {
  await db.update(orders).set({ status: "printed", printedAt: new Date() }).where(live(number));
}

// Also used to correct the courier or number later; the first shipping date is kept.
export async function markShipped(number: number, carrier: string, carrierTracking: string) {
  await db.update(orders).set({ carrier, carrierTracking, shippedAt: sql`coalesce(${orders.shippedAt}, now())` }).where(live(number));
}

// A customer may cancel their own order only before staff start on it.
export async function cancelOwnOrder(number: number, accountId: string) {
  const done = await db
    .update(orders)
    .set({ status: "cancelled" })
    .where(and(eq(orders.orderNumber, number), eq(orders.buyerAccountId, accountId), eq(orders.status, "submitted"), isNull(orders.shippedAt)))
    .returning({ id: orders.id });
  return done.length > 0;
}

export async function clearCart(userId: string) {
  await db.delete(cartItem).where(eq(cartItem.cartId, await cartId(userId)));
}

// Only before it has shipped.
export async function cancelOrder(number: number) {
  const done = await db.update(orders).set({ status: "cancelled" }).where(and(live(number), isNull(orders.shippedAt))).returning({ id: orders.id });
  return done.length > 0;
}

export async function markEmailed(number: number) {
  await db.update(orders).set({ confirmationEmailedAt: new Date() }).where(eq(orders.orderNumber, number));
}

export const listAddresses = (accountId: string) =>
  db.select().from(address).where(eq(address.buyerAccountId, accountId)).orderBy(desc(address.isDefault), asc(address.line1));

// Editing or removing an address never changes past orders: each keeps its own copy.
export async function updateAddress(accountId: string, id: string, a: { line1: string; city: string; state: string; postalCode: string }) {
  await db.update(address).set(a).where(and(eq(address.id, id), eq(address.buyerAccountId, accountId)));
}

export async function makeDefaultAddress(accountId: string, id: string) {
  if (!(await listAddresses(accountId)).some((a) => a.id === id)) return;
  await db.update(address).set({ isDefault: sql`${address.id} = ${id}` }).where(eq(address.buyerAccountId, accountId));
}

// False when it is the only one left, since an order needs somewhere to go.
export async function removeAddress(accountId: string, id: string) {
  const mine = await listAddresses(accountId);
  const target = mine.find((a) => a.id === id);
  if (!target || mine.length === 1) return false;
  await db.delete(address).where(eq(address.id, id));
  if (target.isDefault) await makeDefaultAddress(accountId, mine.find((a) => a.id !== id)!.id);
  return true;
}

export async function addAddress(accountId: string, a: { line1: string; city: string; state: string; postalCode: string }) {
  const existing = await listAddresses(accountId);
  if (existing.length >= 20) return false;
  await db.insert(address).values({ ...a, buyerAccountId: accountId, isDefault: existing.length === 0 });
  return true;
}
