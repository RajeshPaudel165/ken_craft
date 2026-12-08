import Link from "next/link";
import { newArrivalProducts } from "@/lib/catalog";
import { toView } from "@/lib/mock";
import { ProductCard } from "./ProductCard";

// The newest styles from the catalog, without prices.
export async function NewArrivals() {
  const items = (await newArrivalProducts()).slice(0, 4).map((p) => toView(p));
  if (items.length === 0) return null;
  return (
    <section className="mx-auto max-w-6xl px-6 pt-24">
      <div data-reveal className="flex items-end justify-between">
        <h2 className="text-4xl font-bold tracking-tight">
          Just <span className="serif-italic">added.</span>
        </h2>
        <Link href="/new-arrivals" className="text-sm text-accent">
          All new arrivals ›
        </Link>
      </div>
      <ul data-stagger className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        {items.map((p) => (
          <li key={p.style}>
            <ProductCard p={p} href={`/products/${p.style}`} />
          </li>
        ))}
      </ul>
    </section>
  );
}
