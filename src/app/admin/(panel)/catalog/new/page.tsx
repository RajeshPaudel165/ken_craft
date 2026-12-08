import { requireSection } from "@/lib/auth/guard";
import Link from "next/link";
import { DemoForm } from "@/components/DemoForm";
import { btnGhost, btnPrimary, Field, inputCls } from "@/components/ui";
import { collections, departments } from "@/lib/mock";

export const metadata = { title: "New product | KenCraft staff" };

export default async function NewProductPage() {
  await requireSection("catalog");
  return (
    <div className="max-w-3xl">
      <Link href="/admin/catalog" className="text-xs text-accent">‹ Catalog</Link>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">New product</h1>
      <DemoForm next="/admin/catalog" className="mt-6 space-y-6">
        <fieldset className="space-y-4 rounded-3xl bg-white p-7">
          <legend className="sr-only">Product</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Style number" name="style" required />
            <Field label="Name" name="name" required />
          </div>
          <Field label="Description" name="description">
            <textarea name="description" rows={3} className={inputCls} />
          </Field>
          <Field label="Department" name="department" required>
            <select name="department" required defaultValue="" className={inputCls}>
              <option value="" disabled>Select…</option>
              {departments.map((d) => (
                <option key={d.slug} value={d.slug}>{"parent" in d ? `  ${d.name} (${d.parent})` : d.name}</option>
              ))}
            </select>
          </Field>
          <fieldset>
            <legend className="text-xs font-medium">Collections</legend>
            <div className="mt-2 flex gap-5">
              {collections.map((c) => (
                <label key={c.slug} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="collections" value={c.slug} className="size-4 accent-[#0066cc]" />{c.name}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="isNew" className="size-4 accent-[#0066cc]" /> Mark as new arrival
          </label>
        </fieldset>

        <fieldset className="space-y-3 rounded-3xl bg-white p-7">
          <legend className="px-0 text-sm font-semibold">Variants (SKUs)</legend>
          {[0, 1].map((i) => (
            <div key={i} className="grid gap-3 sm:grid-cols-5">
              <input aria-label="SKU" placeholder="SKU" className={inputCls} />
              <input aria-label="Size" placeholder="Size" className={inputCls} />
              <input aria-label="Stone" placeholder="Stone" className={inputCls} />
              <input aria-label="Finish" placeholder="Finish" className={inputCls} />
              <input aria-label="Wholesale price" placeholder="Price" inputMode="decimal" className={inputCls} />
            </div>
          ))}
          <p className="text-[11px] text-muted">More rows can be added once this form is connected.</p>
        </fieldset>

        <fieldset className="space-y-3 rounded-3xl bg-white p-7">
          <legend className="px-0 text-sm font-semibold">Photos</legend>
          <input type="file" multiple accept="image/jpeg,image/png,image/webp" className={inputCls} aria-label="Product photos" />
          <p className="text-[11px] text-muted">JPG, PNG or WebP (no SVG). Photos are re-encoded on upload. Crop and reorder after upload. Name files by SKU, e.g. KC1234_1.jpg.</p>
        </fieldset>

        <div className="flex gap-3">
          <button className={btnGhost}>Save draft</button>
          <button className={btnPrimary}>Preview and publish</button>
        </div>
      </DemoForm>
    </div>
  );
}
