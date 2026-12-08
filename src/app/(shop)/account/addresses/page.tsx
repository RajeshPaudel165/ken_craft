import { addAddress } from "@/app/(shop)/actions";
import { ActionForm } from "@/components/ActionForm";
import { btnGhost, Field } from "@/components/ui";
import { requireApprovedBuyer } from "@/lib/auth/buyer";
import { getAddresses } from "@/lib/data/orders";

export const metadata = { title: "Addresses | KenCraft" };

export default async function AddressesPage() {
  const { buyer } = await requireApprovedBuyer();
  const addresses = await getAddresses(buyer.accountId);
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="space-y-4">
        {addresses.map((a) => (
          <section key={a.id} className="rounded-3xl bg-surface p-7 text-sm">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-muted">{a.isDefault ? "Default shipping address" : a.label ?? "Shipping address"}</h2>
            <p className="mt-3">{buyer.company}<br />{a.line1}{a.line2 ? <>, {a.line2}</> : null}<br />{a.city}, {a.state} {a.postalCode}</p>
          </section>
        ))}
      </div>
      <ActionForm action={addAddress} className="space-y-4 rounded-3xl border border-hairline p-7">
        <h2 className="text-sm font-semibold">Add an address</h2>
        <Field label="Street address" name="line1" required autoComplete="address-line1" />
        <Field label="Suite / unit (optional)" name="line2" autoComplete="address-line2" />
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="City" name="city" required />
          <Field label="State" name="state" required />
          <Field label="ZIP" name="zip" required />
        </div>
        <button className={btnGhost}>Save address</button>
      </ActionForm>
    </div>
  );
}
