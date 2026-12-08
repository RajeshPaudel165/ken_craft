// Catalog reads from Postgres. Server only. Returns the same Product shape the pages
// used with sample data, so page code did not change shape.
//
// Cached with "use cache" and the "catalog" tag: call updateTag("catalog") or
// revalidateTag("catalog") after any product, price or taxonomy change.
import { asc, eq, inArray } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db";
import { collection, department, product, productCollection, variant } from "@/db/schema";
import type { Product } from "@/lib/products";
import type { ArtKind } from "@/lib/site";
import { childDepartments } from "@/lib/taxonomy";

async function loadPublished(): Promise<Product[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("hours");

  const rows = await db
    .select({
      id: product.id,
      style: product.styleNumber,
      name: product.name,
      description: product.description,
      department: department.slug,
      art: product.art,
      isNew: product.isNewArrival,
    })
    .from(product)
    .leftJoin(department, eq(product.departmentId, department.id))
    .where(eq(product.status, "published"))
    .orderBy(asc(product.styleNumber));
  if (rows.length === 0) return [];

  const ids = rows.map((r) => r.id);
  const [variants, links] = await Promise.all([
    db
      .select()
      .from(variant)
      .where(inArray(variant.productId, ids))
      .orderBy(asc(variant.sku)),
    db
      .select({ productId: productCollection.productId, slug: collection.slug })
      .from(productCollection)
      .innerJoin(collection, eq(productCollection.collectionId, collection.id))
      .where(inArray(productCollection.productId, ids)),
  ]);

  return rows
    .map((r) => ({
      style: r.style,
      name: r.name,
      description: r.description ?? "",
      department: r.department ?? "",
      art: r.art as ArtKind,
      isNew: r.isNew,
      collections: links.filter((l) => l.productId === r.id).map((l) => l.slug),
      variants: variants
        .filter((v) => v.productId === r.id && v.active)
        .map((v) => ({
          sku: v.sku,
          size: v.size ?? undefined,
          stone: v.stone ?? undefined,
          finish: v.finish ?? undefined,
          price: Number(v.wholesalePrice),
        })),
    }))
    .filter((p) => p.variants.length > 0);
}

export const getProducts = () => loadPublished();

export async function getProduct(style: string) {
  return (await loadPublished()).find((p) => p.style === style);
}

export async function getProductsInDepartment(slug: string) {
  const ids = new Set<string>([slug, ...childDepartments(slug).map((d) => d.slug)]);
  return (await loadPublished()).filter((p) => ids.has(p.department));
}

export async function getProductsInCollection(slug: string) {
  return (await loadPublished()).filter((p) => p.collections.includes(slug));
}

export async function getNewArrivals() {
  return (await loadPublished()).filter((p) => p.isNew);
}

// Drawing for a SKU on cart, order and admin lines.
export async function getThumbs(): Promise<Record<string, { art: ArtKind; collection?: string }>> {
  const out: Record<string, { art: ArtKind; collection?: string }> = {};
  for (const p of await loadPublished()) for (const v of p.variants) out[v.sku] = { art: p.art, collection: p.collections[0] };
  return out;
}
