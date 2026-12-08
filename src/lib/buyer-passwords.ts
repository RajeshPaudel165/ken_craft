// Server only. Changing and resetting customer passwords. Either one signs out older sessions.
import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt, like } from "drizzle-orm";
import { db } from "@/db";
import { buyerUser, signInAttempt } from "@/db/schema";

const RESET_HOURS = 24;
const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export async function findUserByEmail(email: string) {
  const [user] = await db.select({ id: buyerUser.id, name: buyerUser.name, email: buyerUser.email }).from(buyerUser).where(eq(buyerUser.email, email.toLowerCase()));
  return user;
}

export async function passwordHashOf(userId: string) {
  const [user] = await db.select({ hash: buyerUser.passwordHash }).from(buyerUser).where(eq(buyerUser.id, userId));
  return user?.hash ?? undefined;
}

export async function setPassword(userId: string, passwordHash: string) {
  await db.update(buyerUser).set({ passwordHash, passwordChangedAt: new Date(), resetHash: null, resetExpiresAt: null }).where(eq(buyerUser.id, userId));
}

// Returns the token once; only its hash is stored. A new one replaces any earlier link.
export async function createResetToken(userId: string) {
  const token = randomBytes(32).toString("base64url");
  await db.update(buyerUser).set({ resetHash: hashToken(token), resetExpiresAt: new Date(Date.now() + RESET_HOURS * 3600_000) }).where(eq(buyerUser.id, userId));
  return token;
}

export async function resetPassword(token: string, passwordHash: string) {
  const [user] = await db
    .update(buyerUser)
    .set({ passwordHash, passwordChangedAt: new Date(), resetHash: null, resetExpiresAt: null })
    .where(and(eq(buyerUser.resetHash, hashToken(token)), gt(buyerUser.resetExpiresAt, new Date())))
    .returning({ email: buyerUser.email });
  if (!user) return false;
  // Earlier wrong guesses should not lock the new password out.
  await db.delete(signInAttempt).where(like(signInAttempt.key, `buyer|${user.email.replace(/[\\%_]/g, "\\$&")}|%`));
  return true;
}
