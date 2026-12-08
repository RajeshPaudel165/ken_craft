import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { QuickAdd } from "@/components/QuickAdd";
import { SaveButton } from "@/components/SaveButton";
import { requireBuyer } from "@/lib/buyer-auth";
import { getProducts } from "@/lib/catalog";
import { savedStyles } from "@/lib/favorites";
import { toView } from "@/lib/mock";

export const metadata = { title: "Saved items | KenCraft" };

export default async function SavedPage() {
  const buyer = await requireBuyer();
  const [styles, products] = await Promise.all([savedStyles(buyer.userId), getProducts()]);
  // Anything no longer in the catalog is left out.
  const items = styles.flatMap((style) => products.filter((p) => p.style === style)).map((p) => toView(p, true));
  if (items.length === 0) {
    return (
      <p className="rounded-3xl bg-surface p-10 text-center text-sm text-muted">
        Nothing saved yet. Use “Save for later” on a product. <Link href="/catalog" className="text-accent">Browse the catalog ›</Link>
      </p>
    );
  }
  return (
    <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {items.map((p) => (
        <li key={p.style}>
          <ProductCard p={p} href={`/catalog/${p.style}`} />
          {p.quickSku && <QuickAdd sku={p.quickSku} />}
          <div className="mt-2 flex justify-center">
            <SaveButton style={p.style} saved />
          </div>
        </li>
      ))}
    </ul>
  );
}
