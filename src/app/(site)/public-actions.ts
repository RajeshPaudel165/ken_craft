"use server";

import { z } from "zod";
import { hashPassword } from "@/lib/auth/staff";
import { resetPassword } from "@/lib/buyer-passwords";
import { addMessage } from "@/lib/messages";
import { tooMany } from "@/lib/throttle";
import { company } from "@/lib/site";

export type FormResult = { ok?: boolean; message?: string };

const email = z.string().trim().max(200).email("Enter a valid email.");
const unavailable = { message: `This form is not working right now. Please email ${company.email}.` };
const slow = { message: "Too many attempts. Try again in 15 minutes." };

export async function contactAction(formData: FormData): Promise<FormResult> {
  const parsed = z
    .object({ name: z.string().trim().min(1, "Enter your name.").max(100), email, message: z.string().trim().min(1, "Write a message.").max(3000) })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { message: parsed.error.issues[0].message };
  if (!process.env.DATABASE_URL) return unavailable;
  if (await tooMany("contact")) return slow;
  const { name, message: body } = parsed.data;
  if (!(await addMessage({ kind: "contact", name, email: parsed.data.email, body }))) return unavailable;
  return { ok: true, message: "Thank you. Your message has reached our team." };
}

export async function requestResetAction(formData: FormData): Promise<FormResult> {
  const parsed = email.safeParse(formData.get("email"));
  if (!parsed.success) return { message: parsed.error.issues[0].message };
  if (!process.env.DATABASE_URL) return unavailable;
  if (await tooMany("reset-request")) return slow;
  await addMessage({ kind: "reset", email: parsed.data });
  // The same answer whether or not the account exists.
  return { ok: true, message: "Request received. If there is an account for that email, our team will contact you with a reset link." };
}

export async function resetPasswordAction(formData: FormData): Promise<FormResult> {
  const parsed = z
    .object({ token: z.string().min(20, "This link is not complete.").max(100), password: z.string().min(12, "Use a password of at least 12 characters.").max(200), confirm: z.string() })
    .refine((d) => d.password === d.confirm, { message: "The passwords don't match." })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { message: parsed.error.issues[0].message };
  if (!process.env.DATABASE_URL) return unavailable;
  if (await tooMany("reset-password")) return slow;
  if (!(await resetPassword(parsed.data.token, hashPassword(parsed.data.password)))) {
    return { message: "This reset link has expired or was already used. Ask for a new one." };
  }
  return { ok: true, message: "Password changed. You can sign in now." };
}
