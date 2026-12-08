"use client";

import Link from "next/link";
import { startTransition, useActionState, useState, type FormEvent } from "react";
import { registerBuyer, signInBuyer, type AuthFormState } from "@/app/(site)/auth-actions";
import { btnGhost, btnPrimary, Field, inputCls } from "@/components/ui";
import { authClient } from "@/lib/auth/buyer-client";
import { countries, regions } from "@/lib/registration";

function GoogleButton({ label }: { label: string }) {
  const [busy, setBusy] = useState(false);
  return <button type="button" disabled={busy} onClick={async () => {
    setBusy(true);
    // New Google users land on /sign-up to add their business details.
    const { error } = await authClient.signIn.social({ provider: "google", callbackURL: "/catalog", newUserCallbackURL: "/sign-up" });
    if (error) setBusy(false);
  }} className={`${btnGhost} w-full gap-3 sm:py-3`}>
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8l4-3.1z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z"/></svg>
    {busy ? "Opening Google…" : label}
  </button>;
}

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

// mode "complete": signed in (usually with Google) but no business details yet,
// so the email and password fields are skipped.
export function AccountForm({ mode, google = false, email }: { mode: "login" | "signup" | "complete"; google?: boolean; email?: string }) {
  const signup = mode !== "login";
  const completing = mode === "complete";
  const [country, setCountry] = useState("US");
  const [visible, setVisible] = useState(false);
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(signup ? registerBuyer : signInBuyer, {});
  const notice = state.error ?? "";
  const regionOptions = regions[country];

  // Submitted by hand rather than through the form's action prop, so a rejected
  // attempt keeps what the person typed instead of clearing the form.
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (signup && !completing && data.get("password") !== data.get("confirmPassword")) {
      const confirmation = form.elements.namedItem("confirmPassword") as HTMLInputElement;
      confirmation.setCustomValidity("Passwords must match.");
      confirmation.reportValidity();
      return;
    }
    startTransition(() => formAction(data));
  }

  const section = "space-y-5 rounded-3xl border border-hairline bg-white p-6 sm:p-8";
  return <form onSubmit={submit} onInput={(event) => {
    const target = event.target;
    if (target instanceof HTMLInputElement) target.setCustomValidity("");
    if (signup) {
      const confirmation = event.currentTarget.elements.namedItem("confirmPassword");
      if (confirmation instanceof HTMLInputElement) confirmation.setCustomValidity("");
    }
  }} className="space-y-6">
    {google && !completing && <>
      <GoogleButton label={signup ? "Sign up with Google" : "Continue with Google"} />
      <p className="flex items-center gap-3 text-[11px] uppercase tracking-widest text-muted"><span className="h-px flex-1 bg-hairline" />or with email<span className="h-px flex-1 bg-hairline" /></p>
    </>}
    {completing && <p className="rounded-2xl bg-surface p-4 text-sm leading-6">Signed in as <strong>{email}</strong>. Tell us about your business to finish your application.</p>}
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
        <p className="rounded-2xl bg-surface p-4 text-xs leading-6 text-muted">Please email a copy of your resale certificate to <a href="mailto:sales@kencraft.com" className="font-medium text-accent underline underline-offset-4">sales@kencraft.com</a> for validation and to complete your wholesale registration.</p>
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
        {!completing && <Field label="Email" name="email" required type="email" autoComplete="email" />}
      </fieldset>
      {!completing && <fieldset className={section}>
        <legend className="px-2 text-sm font-semibold">Create your account</legend>
        <p className="text-sm leading-6 text-muted">Set a password for your next visit. Wholesale pricing becomes available after your business is approved.</p>
        <div className="grid gap-5 sm:grid-cols-2"><PasswordField /><PasswordField confirm /></div>
      </fieldset>}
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
    <button type="submit" disabled={pending} className={`${btnPrimary} w-full sm:py-3`}>{pending ? "One moment…" : completing ? "Submit application" : signup ? "Create account" : "Sign in"}</button>
    {notice && <p role="alert" className="rounded-2xl border border-hairline bg-surface p-4 text-sm leading-6">{notice}</p>}
    {!completing && <p className="text-center text-sm text-muted">{signup ? "Already have an account?" : "New to KenCraft?"} <Link href={signup ? "/sign-in" : "/sign-up"} className="font-medium text-accent hover:underline">{signup ? "Sign in" : "Create an account"}</Link></p>}
  </form>;
}
