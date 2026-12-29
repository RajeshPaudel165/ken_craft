import Link from "next/link";
import { ImportForm, PhotoImportForm } from "@/components/ImportForm";
import { requireSection } from "@/lib/auth/guard";
import { importColumns } from "@/lib/product-input";

export const metadata = { title: "Import CSV or Excel | KenCraft staff" };

export default async function ImportPage() {
  await requireSection("catalog");
  return (
    <div className="max-w-3xl">
      <Link href="/admin/catalog" className="text-xs text-accent">‹ Catalog</Link>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Import CSV or Excel</h1>
      <p className="mt-1 text-sm text-muted">One row per SKU. You see a preview with any row errors before anything is saved.</p>
      <p className="mt-3 text-sm text-muted">You can also upload a consolidated Item Info workbook. Item # identifies each SKU. The import retains all VM codes and matches existing photos by SKU. Gram-priced items use average weight times the daily gram price. Missing prices require a quote.</p>
      <ImportForm />
      <PhotoImportForm />
      <section className="mt-6 rounded-3xl bg-white p-7">
        <h2 className="text-sm font-semibold">Columns for the first row</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {importColumns.map((c) => <li key={c} className="rounded-full bg-surface px-3 py-1 font-mono text-[11px]">{c}</li>)}
        </ul>
        <p className="mt-4 text-[11px] text-muted">
          Include sku, category and price. Use style_number to group variants. Category examples include “Women Rings”, “Kids” or “Chain”.
          Collections: cz, larimar, opal. Include units in measurements. Inventory is a whole number. Stock overrides availability when supplied.
        </p>
        <a
          href={`data:text/csv;charset=utf-8,${encodeURIComponent(`${importColumns.join(",")}\nKC2001,Example Ring,Sterling band,Women Rings,cz,KC2001-7,7,CZ,Rhodium,12.50,20,3 mm,4 g,18 x 3 mm,\n`)}`}
          download="product-template.csv"
          className="mt-3 inline-block text-xs text-accent"
        >
          Download a template
        </a>
      </section>
    </div>
  );
}
