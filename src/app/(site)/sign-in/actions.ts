"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { BUYER_COOKIE, BUYER_HOURS, signBuyer } from "@/lib/auth/session";
import { passwordMatches } from "@/lib/auth/staff";
import { staffStore } from "@/lib/auth/store";
import { CART_COOKIE, setCartCookie } from "@/lib/buyer-cookie";
import { buyersAvailable, findLogin } from "@/lib/buyers";
import { getCart } from "@/lib/orders";

export type BuyerSignInResult = { to?: string; error?: string };

const schema = z.object({
  email: z.string().trim().toLowerCase().max(200).email(),
  password: z.string().min(1).max(200),
  next: z.string().max(200).optional(),
});

// Back to the customer page they were on their way to, otherwise the home page.
const safeNext = (next?: string) => (next && /^\/(catalog|cart|checkout|account)(\/[\w./-]*)?$/.test(next) ? next : "/");

export async function buyerSignInAction(formData: FormData): Promise<BuyerSignInResult> {
  if (!buyersAvailable()) return { error: "Sign-in is not available yet." };
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "Enter your email and password." };
  const { email, password, next } = parsed.data;

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const key = `buyer|${email}|${ip}`;
  const limit = await staffStore();
  if (await limit.isLocked(key)) return { error: "Too many attempts. Try again in 15 minutes." };

  const login = await findLogin(email);
  if (!passwordMatches(password, login?.hash ?? undefined) || !login) {
    await limit.recordFailure(key);
    return { error: "That email and password don't match." };
  }
  await limit.clearFailures(key);
  // Account status is only revealed to someone who knows the password.
  if (login.status === "pending") return { error: "Your application is still being reviewed." };
  if (login.status === "declined") return { error: "This account is not approved. Please contact us." };

  const now = Math.floor(Date.now() / 1000);
  const token = await signBuyer({ userId: login.userId, since: now, exp: now + BUYER_HOURS * 3600 });
  if (!token) return { error: "Sign-in is not set up on this server yet." };
  const jar = await cookies();
  jar.set(BUYER_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: BUYER_HOURS * 3600,
  });
  setCartCookie(jar, (await getCart(login.userId)).length);
  return { to: safeNext(next) };
}

export async function buyerSignOutAction() {
  const jar = await cookies();
  jar.delete(BUYER_COOKIE);
  jar.delete(CART_COOKIE);
  redirect("/");
}
