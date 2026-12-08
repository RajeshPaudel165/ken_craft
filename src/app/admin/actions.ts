"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { SESSION_COOKIE, SESSION_HOURS, signSession } from "@/lib/auth/session";
import { authConfigured, authenticate, clearFailures, isLocked, recordFailure } from "@/lib/auth/staff";

export type SignInState = { error?: string };

const schema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1).max(200),
  next: z.string().optional(),
});

// Only ever send staff back to somewhere inside /admin (never an off-site or protocol-relative URL).
const safeNext = (next?: string) =>
  next && next.startsWith("/admin") && !next.startsWith("//") && !next.startsWith("/admin/sign-in") ? next : "/admin";

export async function signInAction(_prev: SignInState, formData: FormData): Promise<SignInState> {
  if (!authConfigured()) return { error: "Staff sign-in is not set up on this server yet." };

  const parsed = schema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next") ?? undefined,
  });
  if (!parsed.success) return { error: "Enter your email and password." };
  const { email, password, next } = parsed.data;

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const key = `${email.toLowerCase()}|${ip}`;
  if (isLocked(key)) return { error: "Too many attempts. Try again in 15 minutes." };

  const user = authenticate(email, password);
  if (!user) {
    recordFailure(key);
    await new Promise((resolve) => setTimeout(resolve, 400));
    // Same message whether the email exists or not.
    return { error: "That email and password don't match." };
  }
  clearFailures(key);

  const exp = Math.floor(Date.now() / 1000) + SESSION_HOURS * 3600;
  const token = await signSession({ ...user, exp });
  if (!token) return { error: "Staff sign-in is not set up on this server yet." };

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_HOURS * 3600,
  });
  redirect(safeNext(next));
}

export async function signOutAction() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/sign-in");
}
