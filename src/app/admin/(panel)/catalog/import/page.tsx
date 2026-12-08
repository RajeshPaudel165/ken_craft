import { requireSection } from "@/lib/auth/guard";
import Link from "next/link";
import { btnPrimary, inputCls } from "@/components/ui";

export const metadata = { title: "Import Excel | KenCraft staff" };

const columns = ["style_number", "name", "department", "collections", "new_arrival", "sku", "size", "stone", "finish", "wholesale_price"];

export default async function ImportPage() {
  await requireSection("catalog");
  return (
    <div className="max-w-3xl">
      <Link href="/admin/catalog" className="text-xs text-accent">‹ Catalog</Link>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Import from Excel</h1>
      <p className="mt-1 text-sm text-muted">Catalog staff only. One row per SKU. You will see a preview with row errors before anything is saved.</p>

      <section className="mt-6 space-y-4 rounded-3xl bg-white p-7">
        <input type="file" accept=".xlsx" aria-label="Excel file" className={inputCls} />
        <button disabled className={btnPrimary}>Preview import</button>
        <p className="text-[11px] text-muted">Disabled in demo mode.</p>
      </section>

      <section className="mt-6 rounded-3xl bg-white p-7">
        <h2 className="text-sm font-semibold">Expected columns (draft, to confirm with the client)</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {columns.map((c) => <li key={c} className="rounded-full bg-surface px-3 py-1 font-mono text-[11px]">{c}</li>)}
        </ul>
        <p className="mt-4 text-[11px] text-muted">Photos are uploaded separately and matched by name, e.g. KC1234_1.jpg for SKU KC1234.</p>
      </section>
    </div>
  );
}
