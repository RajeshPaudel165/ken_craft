import { requireSection } from "@/lib/auth/guard";
import Link from "next/link";
import { Thumb } from "@/components/Thumb";
import { btnDark, btnGhost, StatusBadge } from "@/components/ui";
import { findDepartment, products } from "@/lib/mock";

export const metadata = { title: "Catalog | KenCraft staff" };

export default async function AdminCatalogPage() {
  await requireSection("catalog");
  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Catalog</h1>
        <div className="flex gap-3">
          <Link href="/admin/catalog/import" className={btnGhost}>Import Excel</Link>
          <Link href="/admin/catalog/new" className={btnDark}>New product</Link>
        </div>
      </div>
      <div className="mt-6 overflow-hidden rounded-3xl bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface text-xs text-muted">
            <tr><th className="p-4">Style</th><th className="p-4">Name</th><th className="p-4">Department</th><th className="p-4">SKUs</th><th className="p-4">New</th><th className="p-4">Status</th></tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.style} className="border-t border-hairline">
                <td className="p-4 font-medium">
                  <span className="flex items-center gap-3"><Thumb sku={p.variants[0].sku} art={p.art} collection={p.collections[0]} className="size-10" />{p.style}</span>
                </td>
                <td className="p-4">{p.name}</td>
                <td className="p-4">{findDepartment(p.department)?.name}</td>
                <td className="p-4">{p.variants.length}</td>
                <td className="p-4">{p.isNew ? "Yes" : "-"}</td>
                <td className="p-4"><StatusBadge status="published" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
