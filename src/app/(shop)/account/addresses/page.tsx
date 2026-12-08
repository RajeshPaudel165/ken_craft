import { addressChoiceAction, updateAddressAction } from "@/app/(shop)/actions";
import { ActionForm } from "@/components/ActionForm";
import { AddressForm } from "@/components/AddressForm";
import { btnGhost, inputCls } from "@/components/ui";
import { requireBuyer } from "@/lib/buyer-auth";
import { listAddresses } from "@/lib/orders";

export const metadata = { title: "Addresses | KenCraft" };

export default async function AddressesPage() {
  const buyer = await requireBuyer();
  const addresses = await listAddresses(buyer.accountId);
  const field = (name: string, label: string, value: string) => (
    <input name={name} aria-label={label} placeholder={label} defaultValue={value} required className={inputCls} />
  );
  return (
    <div className="grid items-start gap-6 md:grid-cols-2">
      <ul className="space-y-4">
        {addresses.map((a) => (
          <li key={a.id} className="rounded-3xl bg-surface p-7 text-sm">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-muted">{a.isDefault ? "Default shipping address" : "Shipping address"}</h2>
            <p className="mt-3">{buyer.company}<br />{a.line1}<br />{a.city}, {a.state} {a.postalCode}</p>
            <div className="mt-3 flex gap-4 text-xs">
              <form action={addressChoiceAction}>
                <input type="hidden" name="id" value={a.id} />
                {!a.isDefault && <button name="what" value="default" className="mr-4 text-accent">Make default</button>}
                {addresses.length > 1 && <button name="what" value="remove" className="text-[#9b2c1f]">Delete</button>}
              </form>
            </div>
            <details className="mt-3">
              <summary className="cursor-pointer text-xs text-accent">Edit</summary>
              <ActionForm
                // Remounted after a save so the fields show what is stored.
                key={[a.line1, a.city, a.state, a.postalCode].join("|")}
                action={updateAddressAction}
                submit="Save changes"
                className="mt-3 space-y-3"
                buttonClass={btnGhost}
              >
                <input type="hidden" name="id" value={a.id} />
                {field("line1", "Street address", a.line1)}
                {field("city", "City", a.city)}
                {field("state", "State", a.state)}
                {field("zip", "ZIP", a.postalCode)}
              </ActionForm>
            </details>
          </li>
        ))}
      </ul>
      <AddressForm />
    </div>
  );
}
