// Who is the signed-in buyer? Server only. Every shop page, server action and route
// calls one of these itself; the (shop) layout guard is not the only protection.
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "@/db";
import { buyerAccount, buyerUser } from "@/db/schema";
import { auth } from "./buyer-auth";

export type BuyerSession = {
  authUserId: string;
  email: string;
  name: string;
  // Missing until the person fills in the business details on /sign-up.
  buyer: {
    userId: string;
    accountId: string;
    company: string;
    status: "pending" | "approved" | "declined";
    terms: ("net30" | "net45" | "cod")[];
  } | null;
};

// cache(): one lookup per request, however many components ask.
export const getBuyerSession = cache(async (): Promise<BuyerSession | null> => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const [row] = await db
    .select({
      userId: buyerUser.id,
      accountId: buyerAccount.id,
      company: buyerAccount.companyName,
      status: buyerAccount.status,
      terms: buyerAccount.allowedTerms,
    })
    .from(buyerUser)
    .innerJoin(buyerAccount, eq(buyerUser.buyerAccountId, buyerAccount.id))
    .where(eq(buyerUser.authUserId, session.user.id))
    .limit(1);
  return { authUserId: session.user.id, email: session.user.email, name: session.user.name, buyer: row ?? null };
});

export type ApprovedBuyer = BuyerSession & { buyer: NonNullable<BuyerSession["buyer"]> };

// Prices, cart, checkout and account pages: approved buyers only.
export async function requireApprovedBuyer(): Promise<ApprovedBuyer> {
  const s = await getBuyerSession();
  if (!s) redirect("/sign-in");
  if (!s.buyer) redirect("/sign-up");
  if (s.buyer.status !== "approved") redirect("/apply/submitted");
  return s as ApprovedBuyer;
}
