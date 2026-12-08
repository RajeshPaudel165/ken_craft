"use server";

import { z } from "zod";
import { hashPassword } from "@/lib/auth/staff";
import { buyersAvailable, createApplication } from "@/lib/buyers";
import { certificateType } from "@/lib/file-type";
import { tooMany } from "@/lib/throttle";
import { countries } from "@/lib/registration";

export type RegisterState = { ok?: boolean; message?: string };

const text = (label: string, max = 120) => z.string().trim().min(1, `Enter your ${label}.`).max(max);

const schema = z
  .object({
    firstName: text("first name", 60),
    lastName: text("last name", 60),
    company: text("company"),
    taxId: z.string().trim().max(60).optional(),
    country: z.string().refine((c) => countries.some((x) => x.code === c), "Choose a country."),
    address: text("address", 200),
    city: text("city"),
    region: text("state or province"),
    postalCode: text("ZIP or postal code", 20),
    phone: text("phone number", 40),
    email: z.string().trim().max(200).email("Enter a valid email."),
    password: z.string().min(12, "Use a password of at least 12 characters.").max(200),
    confirmPassword: z.string(),
    mailingList: z.string().optional(),
  })
  .refine((d) => d.password === d.confirmPassword, { message: "Passwords must match." });

export async function registerAction(formData: FormData): Promise<RegisterState> {
  if (!buyersAvailable()) return { message: "Registration is not available yet. Please contact us instead." };

  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { message: parsed.error.issues[0].message };
  const d = parsed.data;

  const upload = formData.get("certificate");
  let certificate;
  if (upload instanceof File && upload.size > 0) {
    if (upload.size > 5 * 1024 * 1024) return { message: "The certificate must be 5 MB or smaller." };
    const bytes = Buffer.from(await upload.arrayBuffer());
    const type = certificateType(bytes);
    if (!type) return { message: "Upload the certificate as a PDF, JPG or PNG." };
    certificate = { ...type, bytes };
  }

  if (await tooMany("buyer-signup")) return { message: "Too many attempts. Try again in 15 minutes." };

  const result = await createApplication({
    firstName: d.firstName,
    lastName: d.lastName,
    email: d.email,
    passwordHash: hashPassword(d.password),
    company: d.company,
    taxId: d.taxId || undefined,
    phone: d.phone,
    country: d.country,
    line1: d.address,
    city: d.city,
    state: d.region,
    postalCode: d.postalCode,
    mailingList: d.mailingList === "on",
    certificate,
  });
  if (result === "full") return { message: "We can't take new applications right now. Please contact us." };
  // Same answer for an email already on file, so the form can't reveal who is a customer.
  return {
    ok: true,
    message: certificate
      ? "Application received with your certificate. Our team will review it."
      : "Application received. Email a copy of your resale certificate to sales@kencraft.com so our team can review it.",
  };
}
