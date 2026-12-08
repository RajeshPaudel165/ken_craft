// Server only. Contact form messages and password reset requests, answered from the admin site.
import { and, asc, count, desc, eq, isNotNull, isNull } from "drizzle-orm";

const MAX_OPEN = 500;

async function database() {
  const [{ db }, schema] = await Promise.all([import("@/db"), import("@/db/schema")]);
  return { db, ...schema };
}

export async function openMessageCount(): Promise<number> {
  if (!process.env.DATABASE_URL) return 0;
  const { db, message } = await database();
  const [{ n }] = await db.select({ n: count() }).from(message).where(isNull(message.handledAt));
  return n;
}

export async function addMessage(m: { kind: "contact" | "reset"; name?: string; email: string; body?: string }) {
  const { db, message } = await database();
  const email = m.email.toLowerCase();
  // One open reset request per address is enough.
  if (m.kind === "reset") {
    const [open] = await db.select({ id: message.id }).from(message).where(and(eq(message.kind, "reset"), eq(message.email, email), isNull(message.handledAt)));
    if (open) return true;
  }
  if ((await openMessageCount()) >= MAX_OPEN) return false;
  await db.insert(message).values({ ...m, email });
  return true;
}

// Waiting ones oldest first, then the latest handled.
export async function listMessages() {
  if (!process.env.DATABASE_URL) return { open: [], handled: [] };
  const { db, message } = await database();
  const [open, handled] = await Promise.all([
    db.select().from(message).where(isNull(message.handledAt)).orderBy(asc(message.createdAt)),
    db.select().from(message).where(isNotNull(message.handledAt)).orderBy(desc(message.handledAt)).limit(20),
  ]);
  return { open, handled };
}

export async function markHandled(id: string) {
  const { db, message } = await database();
  await db.update(message).set({ handledAt: new Date() }).where(eq(message.id, id));
}
