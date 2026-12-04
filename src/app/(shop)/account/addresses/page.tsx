import { DemoForm } from "@/components/DemoForm";
import { btnGhost, Field } from "@/components/ui";
import { demoBuyer } from "@/lib/mock";

export const metadata = { title: "Addresses | KenCraft" };

export default function AddressesPage() {
  const a = demoBuyer.address;
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <section className="rounded-3xl bg-surface p-7 text-sm">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-muted">Default shipping address</h2>
        <p className="mt-3">{demoBuyer.company}<br />{a.line1}<br />{a.city}, {a.state} {a.postalCode}</p>
      </section>
      <DemoForm next="/account/addresses" className="space-y-4 rounded-3xl border border-hairline p-7">
        <h2 className="text-sm font-semibold">Add an address</h2>
        <Field label="Street address" name="line1" required autoComplete="address-line1" />
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="City" name="city" required />
          <Field label="State" name="state" required />
          <Field label="ZIP" name="zip" required />
        </div>
        <button className={btnGhost}>Save address</button>
      </DemoForm>
    </div>
  );
}
