// Wholesale applications for the staff Accounts screen. Server only.
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { address, buyerAccount, buyerUser } from "@/db/schema";

export async function getApplications() {
  const rows = await db
    .select({
      id: buyerAccount.id,
      company: buyerAccount.companyName,
      status: buyerAccount.status,
      createdAt: buyerAccount.createdAt,
      contact: buyerUser.name,
      email: buyerUser.email,
      city: address.city,
      state: address.state,
    })
    .from(buyerAccount)
    .leftJoin(buyerUser, eq(buyerUser.buyerAccountId, buyerAccount.id))
    .leftJoin(address, eq(address.buyerAccountId, buyerAccount.id))
    .orderBy(desc(buyerAccount.createdAt), asc(buyerUser.createdAt));
  // One row per account: first contact and address.
  const seen = new Set<string>();
  return rows.filter((r) => !seen.has(r.id) && seen.add(r.id));
}

export async function getApplication(id: string) {
  const [account] = await db.select().from(buyerAccount).where(eq(buyerAccount.id, id)).limit(1);
  if (!account) return undefined;
  const [users, addresses] = await Promise.all([
    db.select().from(buyerUser).where(eq(buyerUser.buyerAccountId, id)).orderBy(asc(buyerUser.createdAt)),
    db.select().from(address).where(eq(address.buyerAccountId, id)).orderBy(desc(address.isDefault)),
  ]);
  return { account, users, addresses };
}
