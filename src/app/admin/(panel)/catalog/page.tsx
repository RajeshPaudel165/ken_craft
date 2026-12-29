import Link from "next/link";
import { setPublishedAction } from "@/app/admin/(panel)/catalog/actions";
import { Thumb } from "@/components/Thumb";
import { btnDark, btnGhost, inputCls, StatusBadge } from "@/components/ui";
import { requireSection } from "@/lib/auth/guard";
import { workbookProducts } from "@/lib/catalog";
import { readProducts } from "@/lib/products-db";
import { findDepartment } from "@/lib/taxonomy";

export const metadata = { title: "Catalog | KenCraft staff" };

export default async function AdminCatalogPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireSection("catalog");
  const q = String((await searchParams).q ?? "").trim().toLowerCase();
  const own = process.env.DATABASE_URL ? await readProducts() : [];
  const ownStyles = new Set(own.map((p) => p.style));
  const rows = [
    ...own.map((p) => ({ ...p, status: p.published ? "published" : "draft", mine: true })),
    ...workbookProducts().filter((p) => !ownStyles.has(p.style)).map((p) => ({ ...p, published: true, status: "workbook", mine: false })),
  ].filter((p) => !q || [p.style, p.name, ...p.variants.map((v) => v.sku)].some((s) => s.toLowerCase().includes(q)));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight">Catalog</h1>
        <div className="flex gap-3">
          <Link href="/admin/catalog/import" className={btnGhost}>Import CSV or Excel</Link>
          <Link href="/admin/catalog/new" className={btnDark}>New product</Link>
        </div>
      </div>
      <p className="mt-1 text-sm text-muted">
        Everything customers can see. “Sample” items come from files and cannot be edited here; set HIDE_SAMPLE_PRODUCTS=1 to remove them.
      </p>
      <form className="mt-5 flex max-w-sm gap-2" role="search">
        <input name="q" defaultValue={q} aria-label="Search products" placeholder="Search style, name or SKU" className={inputCls} />
        <button className={btnGhost}>Search</button>
      </form>
      <div className="mt-4 overflow-x-auto rounded-3xl bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface text-xs text-muted">
            <tr><th className="p-4">Style</th><th className="p-4">Name</th><th className="p-4">Department</th><th className="p-4">SKUs</th><th className="p-4">Status</th><th className="p-4" /></tr>
          </thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-muted">Nothing matches.</td></tr>}
            {rows.slice(0, 300).map((p) => (
              <tr key={p.style} className="border-t border-hairline">
                <td className="p-4 font-medium">
                  <span className="flex items-center gap-3">
                    <Thumb sku={p.variants[0]?.sku ?? p.style} src={p.images?.[0]} className="size-10" />
                    {p.mine ? <Link href={`/admin/catalog/${p.style}`} className="text-accent">{p.style}</Link> : p.style}
                  </span>
                </td>
                <td className="p-4">{p.name}</td>
                <td className="p-4">{findDepartment(p.department)?.name}</td>
                <td className="p-4">{p.variants.length}</td>
                <td className="p-4"><StatusBadge status={p.status} /></td>
                <td className="p-4 text-right">
                  {p.mine && (
                    <form action={setPublishedAction}>
                      <input type="hidden" name="style" value={p.style} />
                      <input type="hidden" name="publish" value={p.published ? "0" : "1"} />
                      <button className="text-xs text-accent">{p.published ? "Hide" : "Publish"}</button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
