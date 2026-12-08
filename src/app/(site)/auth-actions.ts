"use server";

import { APIError } from "better-auth/api";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { address, buyerAccount, buyerUser } from "@/db/schema";
import { auth } from "@/lib/auth/buyer-auth";

export type AuthFormState = { error?: string };

const text = (max: number) => z.string().trim().min(1).max(max);
const optional = (max: number) => z.string().trim().max(max).optional();

const businessSchema = z.object({
  firstName: text(80),
  lastName: text(80),
  company: text(160),
  taxId: optional(60),
  country: z.string().trim().length(2),
  address: text(200),
  city: text(100),
  region: text(100),
  postalCode: text(20),
  phone: text(40),
  mailingList: z.boolean(),
});

function readBusiness(formData: FormData) {
  return businessSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    company: formData.get("company"),
    taxId: formData.get("taxId") || undefined,
    country: formData.get("country"),
    address: formData.get("address"),
    city: formData.get("city"),
    region: formData.get("region"),
    postalCode: formData.get("postalCode"),
    phone: formData.get("phone"),
    mailingList: formData.get("mailingList") === "on",
  });
}

// Creates the pending wholesale account for a signed-in auth user.
async function createBuyerProfile(authUserId: string, email: string, b: z.infer<typeof businessSchema>) {
  await db.transaction(async (tx) => {
    const [account] = await tx
      .insert(buyerAccount)
      .values({ companyName: b.company, phone: b.phone, taxId: b.taxId ?? null, mailingList: b.mailingList })
      .returning({ id: buyerAccount.id });
    await tx.insert(buyerUser).values({
      buyerAccountId: account.id,
      authUserId,
      email: email.toLowerCase(),
      name: `${b.firstName} ${b.lastName}`,
    });
    await tx.insert(address).values({
      buyerAccountId: account.id,
      label: "Business",
      line1: b.address,
      city: b.city,
      state: b.region,
      postalCode: b.postalCode,
      country: b.country,
      isDefault: true,
    });
  });
}

const credentials = z.object({ email: z.string().trim().email().max(254), password: z.string().min(12).max(128) });

// New buyer with email and password, or a buyer who just signed in with Google and
// still needs to tell us about their business (no password fields then).
export async function registerBuyer(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const business = readBusiness(formData);
  if (!business.success) return { error: "Fill in every required field." };
  const h = await headers();

  const existing = await auth.api.getSession({ headers: h });
  if (existing) {
    const [linked] = await db.select({ id: buyerUser.id }).from(buyerUser).where(eq(buyerUser.authUserId, existing.user.id)).limit(1);
    if (!linked) await createBuyerProfile(existing.user.id, existing.user.email, business.data);
    redirect("/apply/submitted");
  }

  const creds = credentials.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!creds.success) return { error: "Enter a valid email and a password of at least 12 characters." };
  if (formData.get("password") !== formData.get("confirmPassword")) return { error: "Passwords must match." };

  const [taken] = await db.select({ id: buyerUser.id }).from(buyerUser).where(eq(buyerUser.email, creds.data.email.toLowerCase())).limit(1);
  if (taken) return { error: "An account with that email already exists. Sign in instead." };

  let userId: string;
  try {
    const res = await auth.api.signUpEmail({
      body: { email: creds.data.email, password: creds.data.password, name: `${business.data.firstName} ${business.data.lastName}` },
      headers: h,
    });
    userId = res.user.id;
  } catch (e) {
    if (e instanceof APIError) return { error: e.status === "UNPROCESSABLE_ENTITY" ? "An account with that email already exists. Sign in instead." : "We couldn't create your account. Try again." };
    throw e;
  }
  await createBuyerProfile(userId, creds.data.email, business.data);
  redirect("/apply/submitted");
}

export async function signInBuyer(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const creds = z
    .object({ email: z.string().trim().email(), password: z.string().min(1).max(128) })
    .safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!creds.success) return { error: "Enter your email and password." };
  try {
    await auth.api.signInEmail({ body: creds.data, headers: await headers() });
  } catch (e) {
    if (e instanceof APIError) {
      // Same message whether the email exists or not.
      return { error: e.status === "TOO_MANY_REQUESTS" ? "Too many attempts. Try again in a few minutes." : "That email and password don't match." };
    }
    throw e;
  }
  redirect("/catalog");
}

export async function signOutBuyer() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/");
}
