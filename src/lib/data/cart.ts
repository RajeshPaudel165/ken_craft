// Cart reads. Server only. Prices always come from the variant table at read time,
// never from the browser.
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { cart, cartItem, product, variant } from "@/db/schema";

export type CartLine = {
  sku: string;
  name: string;
  detail: string;
  qty: number;
  price: number;
};

export async function getCartLines(buyerUserId: string): Promise<CartLine[]> {
  const rows = await db
    .select({
      sku: variant.sku,
      name: product.name,
      size: variant.size,
      stone: variant.stone,
      finish: variant.finish,
      qty: cartItem.qty,
      price: variant.wholesalePrice,
    })
    .from(cart)
    .innerJoin(cartItem, eq(cartItem.cartId, cart.id))
    .innerJoin(variant, eq(cartItem.variantId, variant.id))
    .innerJoin(product, eq(variant.productId, product.id))
    .where(eq(cart.buyerUserId, buyerUserId))
    .orderBy(asc(variant.sku));
  return rows.map((r) => ({
    sku: r.sku,
    name: r.name,
    detail: [r.size, r.stone, r.finish].filter(Boolean).join(" · "),
    qty: r.qty,
    price: Number(r.price),
  }));
}
