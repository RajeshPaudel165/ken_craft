"use server";

import { eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { auditLog, buyerAccount } from "@/db/schema";
import { requireSection } from "@/lib/auth/guard";

const schema = z.object({
  id: z.string().uuid(),
  decision: z.enum(["approved", "declined"]),
  terms: z.array(z.enum(["net30", "net45", "cod"])),
  reason: z.string().trim().max(1000),
});

export type ReviewInput = z.infer<typeof schema>;

// Approve or decline a wholesale application. Account staff and managers only.
// Emailing the applicant comes with Resend; for now the decision is saved and logged.
export async function reviewAccount(input: ReviewInput): Promise<{ error?: string }> {
  const staff = await requireSection("accounts");
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { error: "Check the decision and try again." };
  const { id, decision, terms, reason } = parsed.data;
  if (decision === "approved" && terms.length === 0) return { error: "Pick at least one payment term." };

  await db.transaction(async (tx) => {
    await tx
      .update(buyerAccount)
      .set({
        status: decision,
        allowedTerms: decision === "approved" ? terms : [],
        approvedAt: decision === "approved" ? new Date() : null,
        declineReason: decision === "declined" ? reason || null : null,
      })
      .where(eq(buyerAccount.id, id));
    await tx.insert(auditLog).values({
      actorEmail: staff.email,
      action: decision === "approved" ? "approved account" : "declined account",
      recordType: "buyer_account",
      recordId: id,
      details: { terms, reason: reason || undefined },
    });
  });
  refresh();
  return {};
}
