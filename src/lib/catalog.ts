// Server only: the product list pages read from. Products managed in the admin site come
// first, followed by the sample products from files (HIDE_SAMPLE_PRODUCTS=1 removes them).
import fs from "node:fs";
import path from "node:path";
import { cacheLife, cacheTag } from "next/cache";
import { products as demoProducts, type Product } from "./mock";
import { childDepartments } from "./taxonomy";

export const CATALOG_TAG = "catalog";

function localSample(): Product[] {
  const file = path.join(process.cwd(), ".local-sample", "products.json");
  return fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, "utf8")) as Product[]) : [];
}

export const sampleProducts = (): Product[] =>
  process.env.HIDE_SAMPLE_PRODUCTS === "1" ? [] : [...localSample(), ...demoProducts];

async function published(): Promise<Product[]> {
  if (!process.env.DATABASE_URL) return [];
  const { readProducts } = await import("./products-db");
  try {
    return await readProducts({ publishedOnly: true });
  } catch (error) {
    // A build must not depend on the database being ready. Running pages still report the fault.
    if (process.env.NEXT_PHASE !== "phase-production-build") throw error;
    console.warn("The database could not be read, so this build has no staff products. Check DATABASE_URL and run db:migrate.");
    return [];
  }
}

function withSamples(own: Product[]): Product[] {
  const taken = new Set(own.flatMap((p) => [p.style, ...p.variants.map((v) => v.sku)]));
  return [...own, ...sampleProducts().filter((p) => !taken.has(p.style) && !p.variants.some((v) => taken.has(v.sku))).map(p => ({ ...p, isNew: false }))];
}

// Cached for pages; admin edits clear it straight away.
export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  return withSamples(await published());
}

// Cached per style, and deliberately not built on getProducts(): a page for a product
// added after the build would otherwise be answered from the build's copy of the list,
// and say "not found" to its first visitor.
export async function findProduct(style: string): Promise<Product | undefined> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  return withSamples(await published()).find((p) => p.style === style);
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
    withSamples(await published()).flatMap((product) => product.variants.map((variant) => [variant.sku, { product, variant }] as const)),
  );
  return (sku: string) => bySku.get(sku);
}
