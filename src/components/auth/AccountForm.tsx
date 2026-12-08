"use client";

import Link from "next/link";
import { useState, useSyncExternalStore, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { buyerSignInAction } from "@/app/(site)/sign-in/actions";
import { registerAction } from "@/app/(site)/sign-up/actions";
import { btnPrimary, Field, inputCls } from "@/components/ui";
import { cartChanged } from "@/lib/cart-events";
import { regions } from "@/lib/registration";

function PasswordField({ confirm = false }: { confirm?: boolean }) {
  const [visible, setVisible] = useState(false);
  return <label className="block">
    <span className="mb-1.5 block text-xs font-medium">{confirm ? "Confirm password" : "Password"} <span className="text-accent">*</span></span>
    <span className="relative block">
      <input name={confirm ? "confirmPassword" : "password"} type={visible ? "text" : "password"} required minLength={12} autoComplete="new-password" className={`${inputCls} pr-20`} />
      <button type="button" onClick={() => setVisible(!visible)} aria-label={`${visible ? "Hide" : "Show"} ${confirm ? "confirmed " : ""}password`} aria-pressed={visible} className="absolute inset-y-0 right-4 text-xs font-medium text-accent">{visible ? "Hide" : "Show"}</button>
    </span>
    {!confirm && <span className="mt-1 block text-[11px] text-muted">Use at least 12 characters.</span>}
  </label>;
}

// countries comes from the server: browsers spell some country names differently, and
// building the list again here would not match the page already shown.
export function AccountForm({ mode, countries = [] }: { mode: "login" | "signup"; countries?: { code: string; name: string }[] }) {
  const signup = mode === "signup";
  const [country, setCountry] = useState("US");
  const [notice, setNotice] = useState("");
  const [visible, setVisible] = useState(false);
  const [sent, setSent] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  // True when someone was sent here because their session ran out.
  const ended = useSyncExternalStore(() => () => {}, () => new URLSearchParams(window.location.search).has("ended"), () => false);
  const regionOptions = regions[country];

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (signup && data.get("password") !== data.get("confirmPassword")) {
      const confirmation = form.elements.namedItem("confirmPassword") as HTMLInputElement;
      confirmation.setCustomValidity("Passwords must match.");
      confirmation.reportValidity();
      return;
    }
    if (!signup) {
      data.set("next", new URLSearchParams(window.location.search).get("next") ?? "");
      start(async () => {
        try {
          const result = await buyerSignInAction(data);
          if (result.to) {
            cartChanged();
            router.push(result.to);
          }
          else setNotice(result.error ?? "");
        } catch {
          setNotice("Something went wrong. Please try again.");
        }
      });
      return;
    }
    // Submitted by hand so the fields keep their values if the server rejects something.
    start(async () => {
      try {
        const result = await registerAction(data);
        setSent(!!result.ok);
        setNotice(result.message ?? "");
      } catch {
        setNotice("Something went wrong and your application was not saved. Please try again.");
      }
    });
  }

  const section = "space-y-5 rounded-3xl border border-hairline bg-white p-6 sm:p-8";
  // The page gets much shorter here, so bring the confirmation into view.
  if (sent) return <p ref={(el) => el?.scrollIntoView({ block: "center" })} role="status" className="rounded-3xl bg-[#dff5e3] p-6 text-sm leading-6 text-[#17622b]">{notice}</p>;
  return <form onSubmit={submit} onInput={(event) => {
    const target = event.target;
    if (target instanceof HTMLInputElement) target.setCustomValidity("");
    if (signup) {
      const confirmation = event.currentTarget.elements.namedItem("confirmPassword");
      if (confirmation instanceof HTMLInputElement) confirmation.setCustomValidity("");
    }
    setNotice("");
  }} className="space-y-6">
    {ended && !signup && <p role="status" className="rounded-2xl bg-[#fff4d6] p-4 text-xs text-[#7a5a00]">Your session ended. Please sign in again.</p>}
    <p className="text-xs text-muted">Fields marked <span className="text-accent">*</span> are required.</p>
    {signup ? <>
      <fieldset className={section}>
        <legend className="px-2 text-sm font-semibold">Customer information</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="First name" name="firstName" required autoComplete="given-name" />
          <Field label="Last name" name="lastName" required autoComplete="family-name" />
        </div>
        <Field label="Company" name="company" required autoComplete="organization" />
        <Field label="Resale / Tax ID number" name="taxId" />
        <Field label="Resale certificate" name="certificate">
          <input name="certificate" type="file" accept="application/pdf,image/jpeg,image/png" className={inputCls} />
        </Field>
        <p className="rounded-2xl bg-surface p-4 text-xs leading-6 text-muted">PDF, JPG or PNG up to 5 MB. If you do not have it to hand, email it later to <a href="mailto:sales@kencraft.com" className="font-medium text-accent underline underline-offset-4">sales@kencraft.com</a>. Your application is not complete without it.</p>
      </fieldset>
      <fieldset className={section}>
        <legend className="px-2 text-sm font-semibold">Business address & contact</legend>
        <Field label="Country" name="country">
          <select name="country" autoComplete="country" value={country} onChange={(event) => setCountry(event.target.value)} className={inputCls}>
            {countries.map(({ code, name }) => <option key={code} value={code}>{name}</option>)}
          </select>
        </Field>
        <Field label="Address" name="address" required autoComplete="street-address" />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="City" name="city" required autoComplete="address-level2" />
          <Field label="State / Province" name="region" required>
            {regionOptions ? <select key={country} name="region" required autoComplete="address-level1" defaultValue="" className={inputCls}>
              <option value="" disabled>Select state / province</option>
              {regionOptions.map((region) => <option key={region}>{region}</option>)}
            </select> : <input key={country} name="region" required autoComplete="address-level1" className={inputCls} />}
          </Field>
          <Field label="ZIP / Postal code" name="postalCode" required autoComplete="postal-code" />
          <Field label="Phone" name="phone" required type="tel" autoComplete="tel" />
        </div>
        <Field label="Email" name="email" required type="email" autoComplete="email" />
      </fieldset>
      <fieldset className={section}>
        <legend className="px-2 text-sm font-semibold">Create your account</legend>
        <p className="text-sm leading-6 text-muted">Set a password for your next visit. Wholesale pricing becomes available after your business is approved.</p>
        <div className="grid gap-5 sm:grid-cols-2"><PasswordField /><PasswordField confirm /></div>
      </fieldset>
      <div className="space-y-5 rounded-3xl bg-surface p-6">
        <p className="text-xs leading-6 text-muted">The final invoice total, including shipping charges, will be determined after your package is prepared.</p>
        <label className="flex items-start gap-3 text-sm"><input name="mailingList" type="checkbox" className="mt-1 size-4 accent-accent" /><span>Join our mailing list<span className="mt-1 block text-xs text-muted">Receive updates about new collections and our product range.</span></span></label>
      </div>
    </> : <div className="space-y-5">
      <Field label="Email" name="email" required type="email" autoComplete="username" />
      <label className="block"><span className="mb-1.5 block text-xs font-medium">Password <span className="text-accent">*</span></span>
        <span className="relative block"><input name="password" required type={visible ? "text" : "password"} autoComplete="current-password" className={`${inputCls} pr-20`} /><button type="button" onClick={() => setVisible(!visible)} aria-pressed={visible} aria-label={`${visible ? "Hide" : "Show"} password`} className="absolute inset-y-0 right-4 text-xs font-medium text-accent">{visible ? "Hide" : "Show"}</button></span>
      </label>
      <div className="text-right text-xs"><Link href="/forgot-password" className="text-accent hover:underline">Forgot password?</Link></div>
    </div>}
    <p className="text-xs leading-5 text-muted">{signup ? "Our team reviews every application. You can sign in once it is approved." : "Only approved wholesale accounts can sign in."}</p>
    <button type="submit" disabled={pending} className={`${btnPrimary} w-full sm:py-3`}>{pending ? "Sending…" : signup ? "Create account" : "Sign in"}</button>
    {notice && <p role="status" className="rounded-2xl border border-hairline bg-surface p-4 text-sm leading-6">{notice}</p>}
    <p className="text-center text-sm text-muted">{signup ? "Already have an account?" : "New to KenCraft?"} <Link href={signup ? "/sign-in" : "/sign-up"} className="font-medium text-accent hover:underline">{signup ? "Sign in" : "Create an account"}</Link></p>
  </form>;
}
