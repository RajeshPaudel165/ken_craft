import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { photoAction, setPublishedAction } from "@/app/admin/(panel)/catalog/actions";
import { ProductForm } from "@/components/ProductForm";
import { btnGhost, StatusBadge } from "@/components/ui";
import { requireSection } from "@/lib/auth/guard";
import { readProducts } from "@/lib/products-db";

export default async function EditProductPage({ params }: { params: Promise<{ style: string }> }) {
  await requireSection("catalog");
  const { style } = await params;
  const [product] = process.env.DATABASE_URL ? await readProducts({ style }) : [];
  if (!product) notFound();

  return (
    <div className="max-w-3xl">
      <Link href="/admin/catalog" className="text-xs text-accent">‹ Catalog</Link>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-bold tracking-tight">{product.style}</h1>
        <StatusBadge status={product.published ? "published" : "draft"} />
        <form action={setPublishedAction} className="ml-auto">
          <input type="hidden" name="style" value={product.style} />
          <input type="hidden" name="publish" value={product.published ? "0" : "1"} />
          <button className={btnGhost}>{product.published ? "Hide from customers" : "Publish"}</button>
        </form>
      </div>

      {product.images && (
        <ul className="mt-6 flex flex-wrap gap-4 rounded-3xl bg-white p-7" aria-label="Photos">
          {product.images.map((src, i) => (
            <li key={src} className="w-28 text-center text-[11px]">
              <span className="relative block size-28 overflow-hidden rounded-2xl bg-surface">
                <Image src={src} alt={`Photo ${i + 1}`} fill sizes="112px" className="object-cover" />
              </span>
              <form action={photoAction} className="mt-1 flex justify-center gap-3">
                <input type="hidden" name="style" value={product.style} />
                <input type="hidden" name="key" value={src.replace("/media/", "")} />
                {i === 0 ? <span className="text-muted">Main photo</span> : <button name="what" value="cover" className="text-accent">Make main</button>}
                <button name="what" value="remove" className="text-[#9b2c1f]">Remove</button>
              </form>
            </li>
          ))}
        </ul>
      )}

      <ProductForm key={product.style} product={product} />
    </div>
  );
}
