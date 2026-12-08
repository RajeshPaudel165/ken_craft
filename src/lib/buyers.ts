// Server only. Wholesale customer applications, stored in the database.
import { randomBytes } from "node:crypto";
import { and, count, desc, eq } from "drizzle-orm";

export const buyersAvailable = () => !!process.env.DATABASE_URL;

const MAX_PENDING = 200;

// Imported on demand: the database module refuses to load without DATABASE_URL.
async function database() {
  const [{ db }, schema] = await Promise.all([import("@/db"), import("@/db/schema")]);
  return { db, ...schema };
}

export const paymentTerms = { net30: "Net 30", net45: "Net 45", cod: "COD" } as const;
export type Term = keyof typeof paymentTerms;

export type NewApplication = {
  firstName: string;
  lastName: string;
  email: string;
  passwordHash: string;
  company: string;
  taxId?: string;
  phone: string;
  country: string;
  line1: string;
  city: string;
  state: string;
  postalCode: string;
  mailingList: boolean;
  certificate?: { type: string; extension: string; bytes: Buffer };
};

export async function createApplication(a: NewApplication): Promise<"saved" | "exists" | "full"> {
  const { db, buyerAccount, buyerUser, address, storedFile, resaleCertificate } = await database();
  const email = a.email.toLowerCase();
  const [taken] = await db.select({ id: buyerUser.id }).from(buyerUser).where(eq(buyerUser.email, email));
  if (taken) return "exists";
  const [{ waiting }] = await db.select({ waiting: count() }).from(buyerAccount).where(eq(buyerAccount.status, "pending"));
  if (waiting >= MAX_PENDING) return "full";

  // Saved together or not at all.
  await db.transaction(async (tx) => {
    const [account] = await tx
      .insert(buyerAccount)
      .values({ companyName: a.company, phone: a.phone, taxId: a.taxId, mailingList: a.mailingList })
      .returning({ id: buyerAccount.id });
    await tx.insert(buyerUser).values({ buyerAccountId: account.id, email, name: `${a.firstName} ${a.lastName}`, passwordHash: a.passwordHash });
    await tx.insert(address).values({
      buyerAccountId: account.id,
      label: "Business",
      line1: a.line1,
      city: a.city,
      state: a.state,
      postalCode: a.postalCode,
      country: a.country,
      isDefault: true,
    });
    if (a.certificate) {
      const { type, extension, bytes } = a.certificate;
      const key = `${randomBytes(16).toString("hex")}.${extension}`;
      await tx.insert(storedFile).values({ key, kind: "certificate", contentType: type, bytes });
      await tx.insert(resaleCertificate).values({ buyerAccountId: account.id, storageKey: key, contentType: type, sizeBytes: bytes.length });
    }
  });
  return "saved";
}

// The password hash is deliberately not selected.
async function select(id?: string) {
  const { db, buyerAccount, buyerUser, address } = await database();
  return db
    .select({
      id: buyerAccount.id,
      company: buyerAccount.companyName,
      phone: buyerAccount.phone,
      taxId: buyerAccount.taxId,
      mailingList: buyerAccount.mailingList,
      status: buyerAccount.status,
      terms: buyerAccount.allowedTerms,
      declineReason: buyerAccount.declineReason,
      submitted: buyerAccount.createdAt,
      contact: buyerUser.name,
      email: buyerUser.email,
      line1: address.line1,
      city: address.city,
      state: address.state,
      postalCode: address.postalCode,
      country: address.country,
    })
    .from(buyerAccount)
    .innerJoin(buyerUser, eq(buyerUser.buyerAccountId, buyerAccount.id))
    .leftJoin(address, and(eq(address.buyerAccountId, buyerAccount.id), eq(address.isDefault, true)))
    .where(id ? eq(buyerAccount.id, id) : undefined)
    .orderBy(desc(buyerAccount.createdAt));
}

export const listApplications = () => select();
export const findApplication = async (id: string) => (await select(id))[0];

export async function pendingApplications(): Promise<number> {
  if (!buyersAvailable()) return 0;
  const { db, buyerAccount } = await database();
  const [{ waiting }] = await db.select({ waiting: count() }).from(buyerAccount).where(eq(buyerAccount.status, "pending"));
  return waiting;
}

export async function decideApplication(id: string, decision: { status: "approved"; terms: Term[] } | { status: "declined"; reason?: string }) {
  const { db, buyerAccount } = await database();
  const approved = decision.status === "approved";
  await db
    .update(buyerAccount)
    .set({
      status: decision.status,
      allowedTerms: approved ? decision.terms : [],
      approvedAt: approved ? new Date() : null,
      declineReason: approved ? null : (decision.reason ?? null),
    })
    .where(eq(buyerAccount.id, id));
}

export async function findLogin(email: string) {
  const { db, buyerAccount, buyerUser } = await database();
  const [row] = await db
    .select({ userId: buyerUser.id, hash: buyerUser.passwordHash, status: buyerAccount.status })
    .from(buyerUser)
    .innerJoin(buyerAccount, eq(buyerUser.buyerAccountId, buyerAccount.id))
    .where(eq(buyerUser.email, email.toLowerCase()));
  return row;
}

export async function findCertificate(accountId: string) {
  const { db, resaleCertificate } = await database();
  const [row] = await db.select().from(resaleCertificate).where(eq(resaleCertificate.buyerAccountId, accountId)).orderBy(desc(resaleCertificate.uploadedAt));
  return row;
}

export async function findBuyer(userId: string) {
  if (!buyersAvailable()) return undefined;
  const { db, buyerAccount, buyerUser, address } = await database();
  const [row] = await db
    .select({
      userId: buyerUser.id,
      accountId: buyerAccount.id,
      passwordChangedAt: buyerUser.passwordChangedAt,
      notifyShipping: buyerUser.notifyShipping,
      defaultTerm: buyerUser.defaultTerm,
      phone: buyerAccount.phone,
      taxId: buyerAccount.taxId,
      mailingList: buyerAccount.mailingList,
      name: buyerUser.name,
      email: buyerUser.email,
      company: buyerAccount.companyName,
      status: buyerAccount.status,
      terms: buyerAccount.allowedTerms,
      line1: address.line1,
      city: address.city,
      state: address.state,
      postalCode: address.postalCode,
    })
    .from(buyerUser)
    .innerJoin(buyerAccount, eq(buyerUser.buyerAccountId, buyerAccount.id))
    .leftJoin(address, and(eq(address.buyerAccountId, buyerAccount.id), eq(address.isDefault, true)))
    .where(eq(buyerUser.id, userId));
  return row && { ...row, terms: row.terms.map((t) => paymentTerms[t]) };
}

export async function saveSettings(
  who: { userId: string; accountId: string },
  s: { name: string; phone: string; notifyShipping: boolean; mailingList: boolean; defaultTerm: Term | null },
) {
  const { db, buyerAccount, buyerUser } = await database();
  await db.update(buyerUser).set({ name: s.name, notifyShipping: s.notifyShipping, defaultTerm: s.defaultTerm }).where(eq(buyerUser.id, who.userId));
  await db.update(buyerAccount).set({ phone: s.phone, mailingList: s.mailingList }).where(eq(buyerAccount.id, who.accountId));
}

// Every session started up to now stops counting.
export async function endSessions(userId: string) {
  const { db, buyerUser } = await database();
  await db.update(buyerUser).set({ passwordChangedAt: new Date(Date.now() + 1000) }).where(eq(buyerUser.id, userId));
}
