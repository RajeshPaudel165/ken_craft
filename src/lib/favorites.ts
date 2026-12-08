// Server only. Styles a customer has saved for later.
import { and, count, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { favorite } from "@/db/schema";

const MAX = 200;

export async function savedStyles(userId: string) {
  const rows = await db.select({ style: favorite.style }).from(favorite).where(eq(favorite.buyerUserId, userId)).orderBy(desc(favorite.createdAt));
  return rows.map((r) => r.style);
}

export async function setSaved(userId: string, style: string, saved: boolean) {
  if (!saved) {
    await db.delete(favorite).where(and(eq(favorite.buyerUserId, userId), eq(favorite.style, style)));
    return;
  }
  const [{ n }] = await db.select({ n: count() }).from(favorite).where(eq(favorite.buyerUserId, userId));
  if (n < MAX) await db.insert(favorite).values({ buyerUserId: userId, style }).onConflictDoNothing();
}
