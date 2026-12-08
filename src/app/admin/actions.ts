"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { refresh } from "next/cache";
import { recordAudit } from "@/lib/audit";
import { requireSection } from "@/lib/auth/guard";
import { signUpAvailable, staffStore } from "@/lib/auth/store";
import { isAdminHost } from "@/lib/auth/host";
import { SESSION_COOKIE, SESSION_HOURS, signSession } from "@/lib/auth/session";
import { authConfigured, authenticate, hashPassword, loadStaff } from "@/lib/auth/staff";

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
  if (!isAdminHost(h.get("host"))) return { error: "Staff sign-in is not available here." };
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const key = `${email.toLowerCase()}|${ip}`;
  const store = await staffStore();
  if (await store.isLocked(key)) return { error: "Too many attempts. Try again in 15 minutes." };

  const user = await authenticate(email, password);
  if (!user) {
    await store.recordFailure(key);
    await new Promise((resolve) => setTimeout(resolve, 400));
    // Same message whether the email exists or not.
    return { error: "That email and password don't match." };
  }
  await store.clearFailures(key);
  if (user === "pending") return { error: "Your request is still waiting for a manager to approve it." };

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

export type SignUpState = { error?: string; sent?: boolean };

const signUpSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your name.").max(80),
    email: z.string().trim().max(200).email("Enter a valid email."),
    password: z.string().min(10, "Use a password of at least 10 characters.").max(200),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, { message: "The passwords don't match." });

export async function signUpAction(_prev: SignUpState, formData: FormData): Promise<SignUpState> {
  const h = await headers();
  if (!isAdminHost(h.get("host")) || !authConfigured() || !signUpAvailable()) return { error: "Sign-up is not available here." };

  const parsed = signUpSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { name, email, password } = parsed.data;

  // Every attempt counts: five per address in 15 minutes.
  const key = `signup|${h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown"}`;
  const store = await staffStore();
  if (await store.isLocked(key)) return { error: "Too many requests. Try again in 15 minutes." };
  await store.recordFailure(key);

  const hash = hashPassword(password);
  const taken = loadStaff().some((u) => u.email.toLowerCase() === email.toLowerCase());
  // Same answer for a known email, so the form can't be used to find out who works here.
  if (!taken && (await store.add({ name, email, hash })) === "full") return { error: "Sign-up is paused. Ask your manager." };
  return { sent: true };
}

const roleSchema = z.object({ id: z.string().uuid(), role: z.enum(["manager", "account", "catalog", "order"]) });

// Server actions can be called directly, so each one checks for a manager itself,
// and nobody can change or remove their own access.
async function otherPerson(id: string) {
  const session = await requireSection("staff");
  const store = await staffStore();
  const own = await store.find(session.email);
  if (id === own?.id) return null;
  const person = (await store.list()).find((p) => p.id === id);
  return person ? { store, session, person } : null;
}

// Approves a request, or changes an approved person's role.
export async function setRoleAction(formData: FormData) {
  const parsed = roleSchema.safeParse(Object.fromEntries(formData));
  const found = await otherPerson(parsed.data?.id ?? "");
  if (parsed.success && found) {
    await found.store.setRole(parsed.data.id, parsed.data.role);
    await recordAudit(found.session, `set staff role to ${parsed.data.role}`, "staff_user", parsed.data.id, found.person.email);
  }
  refresh();
}

export async function removeStaffAction(formData: FormData) {
  const id = z.string().uuid().safeParse(formData.get("id"));
  const found = await otherPerson(id.data ?? "");
  if (id.success && found) {
    await found.store.remove(id.data);
    await recordAudit(found.session, "removed staff member", "staff_user", id.data, found.person.email);
  }
  refresh();
}

export async function signOutAction() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/sign-in");
}
