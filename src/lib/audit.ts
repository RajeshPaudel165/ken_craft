// Server only. Append-only record of what staff did (the database blocks edits and deletes).
import { desc } from "drizzle-orm";

async function database() {
  const [{ db }, { auditLog }] = await Promise.all([import("@/db"), import("@/db/schema")]);
  return { db, auditLog };
}

export async function recordAudit(who: { name: string; email: string }, action: string, recordType: string, recordId: string, label: string) {
  if (!process.env.DATABASE_URL) return;
  const { db, auditLog } = await database();
  await db.insert(auditLog).values({ action, recordType, recordId, details: { by: who.name, email: who.email, label } });
}

export async function listAudit() {
  if (!process.env.DATABASE_URL) return [];
  const { db, auditLog } = await database();
  const rows = await db.select().from(auditLog).orderBy(desc(auditLog.id)).limit(200);
  return rows.map((r) => {
    const d = (r.details ?? {}) as { by?: string; label?: string };
    return {
      id: r.id,
      at: r.createdAt.toISOString().slice(0, 16).replace("T", " "),
      who: d.by ?? "-",
      action: r.action,
      record: d.label ?? r.recordId,
    };
  });
}
