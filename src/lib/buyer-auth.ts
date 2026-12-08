// Server only. Who the signed-in customer is. Called by every private page: proxy.ts
// redirects early, but these checks are what actually protect prices.
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { BUYER_COOKIE, verifyBuyer } from "./auth/session";
import { findBuyer } from "./buyers";

// Looked up on every request, so declining an account ends its access straight away.
export const getBuyer = cache(async () => {
  const session = await verifyBuyer((await cookies()).get(BUYER_COOKIE)?.value);
  if (!session) return null;
  const buyer = await findBuyer(session.userId);
  if (buyer?.status !== "approved") return null;
  // A session older than the last password change no longer counts.
  const changed = buyer.passwordChangedAt ? Math.floor(buyer.passwordChangedAt.getTime() / 1000) : 0;
  return (session.since ?? 0) >= changed ? buyer : null;
});

export async function requireBuyer() {
  return (await getBuyer()) ?? redirect("/sign-in?ended=1");
}
