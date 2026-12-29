// Server-side catalog. The bundled item index contains no prices.
import fs from "node:fs";
import path from "node:path";
import { cacheLife, cacheTag } from "next/cache";
import type { ManagedProduct } from "./products-db";
import type { Product } from "./mock";
import items from "./items.json";
import { childDepartments } from "./taxonomy";

export const CATALOG_TAG = "catalog";

const images = new Map(items.flatMap(p => p.variants.map(v => [v.sku, p.images] as const)));

export function workbookProducts(): Product[] {
  const file = path.join(process.cwd(), ".data", "item-prices.json");
  const prices: Record<string, number> = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {};
  return items.map(p => ({
    ...p, art: "ring", isNew: true,
    variants: p.variants.map(v => ({ ...v, price: prices[v.sku] || 0, stock: prices[v.sku] ? undefined : "out" })),
  }));
}

async function managedProducts(): Promise<ManagedProduct[]> {
  if (!process.env.DATABASE_URL) return [];
  const { readProducts } = await import("./products-db");
  try {
    return await readProducts();
  } catch (error) {
    // A build must not depend on the database being ready. Running pages still report the fault.
    if (process.env.NEXT_PHASE !== "phase-production-build") throw error;
    console.warn("The database could not be read, so this build has no staff products. Check DATABASE_URL and run db:migrate.");
    return [];
  }
}

function mergeCatalog(own: ManagedProduct[]): Product[] {
  const taken = new Set(own.flatMap(p => [p.style, ...p.variants.map(v => v.sku)]));
  const imported = own.some(p => p.isNew);
  const managed = own.filter(p => p.published).map(p => ({
    ...p, images: p.images ?? images.get(p.style) ?? images.get(p.variants[0]?.sku),
  }));
  const initial = workbookProducts().filter(p => !taken.has(p.style) && !p.variants.some(v => taken.has(v.sku)));
  return [...managed, ...initial.map(p => ({ ...p, isNew: !imported }))];
}

// Cached for pages; admin edits clear it straight away.
export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  return mergeCatalog(await managedProducts());
}

// Cached per style, and deliberately not built on getProducts(): a page for a product
// added after the build would otherwise be answered from the build's copy of the list,
// and say "not found" to its first visitor.
export async function findProduct(style: string): Promise<Product | undefined> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  return mergeCatalog(await managedProducts()).find((p) => p.style === style);
}

export async function productsInDepartment(slug: string) {
  const ids = new Set<string>([slug, ...childDepartments(slug).map((d) => d.slug)]);
  return (await getProducts()).filter((p) => ids.has(p.department));
}
export const productsInCollection = async (slug: string) => (await getProducts()).filter((p) => p.collections.includes(slug));
export const newArrivalProducts = async () => (await getProducts()).filter((p) => p.isNew);

// For carts and orders: read now, never from the cache, so prices are current.
export async function skuLookup() {
  const bySku = new Map(
    mergeCatalog(await managedProducts()).flatMap((product) => product.variants.filter(v => v.price > 0).map((variant) => [variant.sku, { product, variant }] as const)),
  );
  return (sku: string) => bySku.get(sku);
}
