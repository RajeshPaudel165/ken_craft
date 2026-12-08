"use server";

import { refresh } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { recordAudit } from "@/lib/audit";
import { requireSection } from "@/lib/auth/guard";
import { publicSiteUrl } from "@/lib/auth/host";
import { createResetToken, findUserByEmail } from "@/lib/buyer-passwords";
import { decideApplication, findApplication } from "@/lib/buyers";

const schema = z.object({
  id: z.string().uuid(),
  decision: z.enum(["approve", "decline"]),
  reason: z.string().trim().max(500).optional(),
  terms: z.array(z.enum(["net30", "net45", "cod"])),
});

export type DecisionState = { error?: string };

export async function decideAccountAction(_prev: DecisionState, formData: FormData): Promise<DecisionState> {
  const session = await requireSection("accounts"); // actions can be called directly, so check here
  const parsed = schema.safeParse({ ...Object.fromEntries(formData), terms: formData.getAll("terms") });
  if (!parsed.success) return { error: "Something in the form was not valid." };
  const { id, decision, reason, terms } = parsed.data;
  if (decision === "approve" && terms.length === 0) return { error: "Choose at least one payment term to approve." };

  await decideApplication(id, decision === "approve" ? { status: "approved", terms } : { status: "declined", reason: reason || undefined });
  await recordAudit(session, `${decision}d account`, "buyer_account", id, (await findApplication(id))?.company ?? id);
  refresh();
  return {};
}

// The link is shown once to the staff member, who passes it to the customer.
export async function createResetLinkAction(formData: FormData): Promise<{ ok?: boolean; message?: string }> {
  const session = await requireSection("accounts");
  const email = z.string().email().safeParse(formData.get("email"));
  const user = email.success ? await findUserByEmail(email.data) : undefined;
  if (!user) return { message: "There is no customer account with that email." };
  const token = await createResetToken(user.id);
  await recordAudit(session, "created password reset link", "buyer_user", user.id, user.email);
  const h = await headers();
  const url = new URL("/reset-password", publicSiteUrl(h.get("host"), h.get("x-forwarded-proto")));
  return { ok: true, message: `${url}#${token}` };
}
