import Link from "next/link";
import { saveSettingsAction, signOutEverywhereAction } from "@/app/(shop)/actions";
import { ActionForm } from "@/components/ActionForm";
import { btnGhost, Field, inputCls } from "@/components/ui";
import { requireBuyer } from "@/lib/buyer-auth";
import { paymentTerms, type Term } from "@/lib/buyers";

export const metadata = { title: "Settings | KenCraft" };

export default async function SettingsPage() {
  const buyer = await requireBuyer();
  const terms = (Object.keys(paymentTerms) as Term[]).filter((t) => buyer.terms.includes(paymentTerms[t]));
  const mail = !!(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
  const box = "rounded-3xl border border-hairline p-7";
  const check = (name: string, label: string, on: boolean) => (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" name={name} defaultChecked={on} className="size-4 accent-[#0066cc]" /> {label}
    </label>
  );

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[1.4fr_1fr]">
      <ActionForm action={saveSettingsAction} submit="Save settings" keep className={`${box} space-y-6`}>
        <fieldset className="space-y-4">
          <legend className="mb-3 text-sm font-semibold">Your details</legend>
          <Field label="Contact name" name="name" required>
            <input name="name" required defaultValue={buyer.name} autoComplete="name" className={inputCls} />
          </Field>
          <Field label="Phone" name="phone" required>
            <input name="phone" type="tel" required defaultValue={buyer.phone ?? ""} autoComplete="tel" className={inputCls} />
          </Field>
        </fieldset>
        <fieldset className="space-y-4">
          <legend className="mb-3 text-sm font-semibold">Checkout</legend>
          <Field label="Preferred payment terms" name="defaultTerm">
            <select name="defaultTerm" defaultValue={buyer.defaultTerm ?? ""} className={inputCls}>
              <option value="">No preference</option>
              {terms.map((t) => <option key={t} value={t}>{paymentTerms[t]}</option>)}
            </select>
          </Field>
          <p className="text-xs text-muted">
            Your default shipping address is set under <Link href="/account/addresses" className="text-accent">Addresses</Link>.
          </p>
        </fieldset>
        <fieldset className="space-y-3">
          <legend className="mb-3 text-sm font-semibold">Email</legend>
          {check("notifyShipping", "Tell me when an order ships", buyer.notifyShipping)}
          {check("mailingList", "News about new collections", buyer.mailingList)}
          {!mail && <p className="text-[11px] text-muted">Your choices are saved. KenCraft has not switched on email yet.</p>}
        </fieldset>
      </ActionForm>

      <div className="space-y-4">
        <section className={`${box} text-sm`}>
          <h2 className="font-semibold">Business account</h2>
          <dl className="mt-3 space-y-2">
            <div><dt className="text-xs text-muted">Company</dt><dd>{buyer.company}</dd></div>
            <div><dt className="text-xs text-muted">Sign-in email</dt><dd className="break-words">{buyer.email}</dd></div>
            <div><dt className="text-xs text-muted">Resale / Tax ID</dt><dd>{buyer.taxId || "-"}</dd></div>
          </dl>
          <p className="mt-3 text-xs text-muted">
            These were checked when you were approved. <Link href="/contact" className="text-accent">Contact us</Link> to change them.
          </p>
        </section>
        <section className={`${box} text-sm`}>
          <h2 className="font-semibold">Security</h2>
          <p className="mt-2"><Link href="/account/password" className="text-accent">Change your password ›</Link></p>
          <p className="mt-4 text-xs text-muted">Used a shared computer, or lost a phone? Sign out everywhere, including here.</p>
          <form action={signOutEverywhereAction} className="mt-3">
            <button className={btnGhost}>Sign out of all devices</button>
          </form>
        </section>
      </div>
    </div>
  );
}
