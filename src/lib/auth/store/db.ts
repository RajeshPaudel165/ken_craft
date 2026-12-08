// Used when DATABASE_URL is set. A staff_user row is:
//   waiting   password set, no role
//   approved  password set, role set, active
//   removed   no password (the row stays, since other records may point to it)
import { and, count, eq, isNotNull, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { role, signInAttempt, staffUser } from "@/db/schema";
import { LOCK_MS, MAX_FAILURES, MAX_PENDING, type StaffRequest, type StaffStore } from "./types";

const columns = {
  id: staffUser.id,
  email: staffUser.email,
  name: staffUser.name,
  hash: staffUser.passwordHash,
  createdAt: staffUser.createdAt,
  active: staffUser.active,
  role: role.name,
};

async function select(email?: string): Promise<StaffRequest[]> {
  const rows = await db
    .select(columns)
    .from(staffUser)
    .leftJoin(role, eq(staffUser.roleId, role.id))
    .where(and(isNotNull(staffUser.passwordHash), email ? eq(staffUser.email, email.toLowerCase()) : undefined))
    .orderBy(staffUser.createdAt);

  return rows.map((r) => {
    const approved = r.active && r.role !== null;
    return {
      id: r.id,
      email: r.email,
      name: r.name,
      hash: r.hash!,
      createdAt: r.createdAt.toISOString(),
      status: approved ? "approved" : "pending",
      role: approved ? r.role! : undefined,
    };
  });
}

export const dbStore: StaffStore = {
  list: () => select(),
  async find(email) {
    return (await select(email))[0];
  },
  async add({ email, name, hash }) {
    const [{ waiting }] = await db
      .select({ waiting: count() })
      .from(staffUser)
      .where(and(isNotNull(staffUser.passwordHash), isNull(staffUser.roleId)));
    if (waiting >= MAX_PENDING) return "full";

    const saved = await db
      .insert(staffUser)
      .values({ email: email.toLowerCase(), name, passwordHash: hash, active: false })
      // Only a removed person's row may be claimed again.
      .onConflictDoUpdate({
        target: staffUser.email,
        set: { name, passwordHash: hash, createdAt: new Date() },
        setWhere: isNull(staffUser.passwordHash),
      })
      .returning({ id: staffUser.id });
    return saved.length ? "saved" : "exists";
  },
  async setRole(id, name) {
    await db.insert(role).values({ name }).onConflictDoNothing();
    const [found] = await db.select({ id: role.id }).from(role).where(eq(role.name, name));
    await db
      .update(staffUser)
      .set({ roleId: found.id, active: true })
      .where(and(eq(staffUser.id, id), isNotNull(staffUser.passwordHash)));
  },
  async remove(id) {
    await db.update(staffUser).set({ passwordHash: null, roleId: null, active: false }).where(eq(staffUser.id, id));
  },
  async isLocked(key) {
    const [row] = await db.select().from(signInAttempt).where(eq(signInAttempt.key, key));
    return !!row?.lockedUntil && row.lockedUntil.getTime() > Date.now();
  },
  async recordFailure(key) {
    // One statement, so simultaneous guesses are all counted. An expired lock restarts at 1.
    const next = sql`case when ${signInAttempt.lockedUntil} <= now() then 1 else ${signInAttempt.failures} + 1 end`;
    const lock = new Date(Date.now() + LOCK_MS).toISOString();
    await db
      .insert(signInAttempt)
      .values({ key, failures: 1 })
      .onConflictDoUpdate({
        target: signInAttempt.key,
        set: {
          failures: next,
          lockedUntil: sql`case when ${next} >= ${MAX_FAILURES} then ${lock}::timestamptz else null end`,
        },
      });
  },
  async clearFailures(key) {
    await db.delete(signInAttempt).where(eq(signInAttempt.key, key));
  },
};
