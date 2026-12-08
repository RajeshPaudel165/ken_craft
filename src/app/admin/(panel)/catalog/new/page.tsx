import Link from "next/link";
import { ProductForm } from "@/components/ProductForm";
import { requireSection } from "@/lib/auth/guard";

export const metadata = { title: "New product | KenCraft staff" };

export default async function NewProductPage() {
  await requireSection("catalog");
  return (
    <div className="max-w-3xl">
      <Link href="/admin/catalog" className="text-xs text-accent">‹ Catalog</Link>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">New product</h1>
      <ProductForm />
    </div>
  );
}
