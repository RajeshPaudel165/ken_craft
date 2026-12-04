import { DemoForm } from "@/components/DemoForm";
import { btnPrimary, Container, Field, inputCls, PageTitle } from "@/components/ui";

export const metadata = { title: "Apply for wholesale | KenCraft" };

export default function ApplyPage() {
  return (
    <>
      <PageTitle
        crumbs={[{ label: "Home", href: "/" }, { label: "Apply for wholesale" }]}
        eyebrow="Wholesale account"
        title="Apply once, online."
        sub="Tell us about your business and upload your resale certificate. Our team reviews it and emails you when your account is open."
      />
      <Container className="max-w-3xl">
        <DemoForm next="/apply/submitted" className="space-y-8">
          <fieldset className="space-y-4 rounded-3xl border border-hairline p-7">
            <legend className="px-2 text-sm font-semibold">Business</legend>
            <Field label="Company name" name="company" required autoComplete="organization" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Business type" name="type" required>
                <select name="type" required className={inputCls} defaultValue="">
                  <option value="" disabled>Select…</option>
                  <option>Retail store</option>
                  <option>Online retailer</option>
                  <option>Boutique or gift shop</option>
                  <option>Other</option>
                </select>
              </Field>
              <Field label="Website" name="website" type="url" placeholder="https://" />
            </div>
          </fieldset>

          <fieldset className="space-y-4 rounded-3xl border border-hairline p-7">
            <legend className="px-2 text-sm font-semibold">Business address</legend>
            <Field label="Street address" name="line1" required autoComplete="address-line1" />
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="City" name="city" required autoComplete="address-level2" />
              <Field label="State" name="state" required autoComplete="address-level1" />
              <Field label="ZIP" name="zip" required autoComplete="postal-code" />
            </div>
          </fieldset>

          <fieldset className="space-y-4 rounded-3xl border border-hairline p-7">
            <legend className="px-2 text-sm font-semibold">Your login</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Your name" name="name" required autoComplete="name" />
              <Field label="Phone" name="phone" type="tel" required autoComplete="tel" />
            </div>
            <Field label="Email" name="email" type="email" required autoComplete="email" />
            <Field label="Password" name="password" type="password" required autoComplete="new-password" hint="At least 12 characters." />
          </fieldset>

          <fieldset className="space-y-4 rounded-3xl border border-hairline p-7">
            <legend className="px-2 text-sm font-semibold">Resale certificate</legend>
            <Field label="Upload certificate" name="certificate" required hint="PDF, JPG or PNG, up to 10 MB. Stored privately. Only our account staff can view it.">
              <input name="certificate" type="file" required accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" className={inputCls} />
            </Field>
          </fieldset>

          {/* Cloudflare Turnstile widget goes here when the form is wired up. */}
          <button className={btnPrimary}>Submit application</button>
        </DemoForm>
      </Container>
    </>
  );
}
