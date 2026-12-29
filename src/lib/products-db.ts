// Server only. Products managed in the admin site.
import { and, sql, asc, count, eq, inArray, ne, notInArray } from "drizzle-orm";
import { db } from "@/db";
import { product, productImage, variant } from "@/db/schema";
import { deleteStoredFile, storeFile } from "./files";
import type { Product } from "./mock";
import type { ProductInput } from "./product-input";
import type { ArtKind } from "./site";

export type ManagedProduct = Product & { published: boolean };

const MAX_PHOTOS = 8;

// Which placeholder drawing to use until a product has a photo.
const artFor = (department: string): ArtKind =>
  department.endsWith("rings") ? "ring"
  : department.endsWith("earrings") ? "earrings"
  : department.endsWith("pendants") ? "pendant"
  : department === "kids" ? "heart"
  : "chain";

export async function readProducts({ publishedOnly = false, style = "" } = {}): Promise<ManagedProduct[]> {
  const rows = await db
    .select()
    .from(product)
    .where(and(eq(product.source, "staff"), publishedOnly ? eq(product.status, "published") : undefined, style ? eq(product.styleNumber, style) : undefined))
    .orderBy(asc(product.styleNumber));
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.id);
  const [variants, images] = await Promise.all([
    db.select().from(variant).where(and(inArray(variant.productId, ids), eq(variant.active, true))).orderBy(asc(variant.sku)),
    db.select().from(productImage).where(inArray(productImage.productId, ids)).orderBy(asc(productImage.sortOrder)),
  ]);

  return rows.map((r) => {
    const photos = images.filter((i) => i.productId === r.id).map((i) => `/media/${i.storageKey}`);
    return {
      style: r.styleNumber,
      name: r.name,
      description: r.description ?? "",
      department: r.departmentSlug ?? "ladies",
      collections: r.collectionSlugs,
      art: artFor(r.departmentSlug ?? ""),
      isNew: r.isNewArrival && !!r.newArrivalAt,
      published: r.status === "published",
      images: photos.length ? photos : undefined,
      variants: variants
        .filter((v) => v.productId === r.id)
        .map((v) => ({ sku: v.sku, height: v.height ?? undefined, weight: v.weight ?? undefined, dimensions: v.dimensions ?? undefined, inventory: v.inventory ?? undefined, size: v.size ?? undefined, stone: v.stone ?? undefined, finish: v.finish ?? undefined, price: Number(v.wholesalePrice), stock: v.availability === "made" || v.availability === "out" ? v.availability : undefined })),
    };
  });
}

export class ProductProblem extends Error {}

// Creates the style, or replaces what is saved for it. SKUs left out are retired rather
// than deleted, because old orders still point at them.
export async function saveProduct(p: ProductInput, publish: boolean) {
  await db.transaction(tx => writeProduct(tx, p, publish));
}

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

export async function importProducts(products: ProductInput[], publish: boolean) {
  if (!products.length) throw new ProductProblem("The file has no products.");
  await db.transaction(async tx => {
    // Serialize overlapping uploads even when there are no previous arrivals.
    await tx.execute(sql`select pg_advisory_xact_lock(71420831)`);
    const arrival = publish ? new Date() : undefined;
    if (!publish) {
      const [live] = await tx.select({ style: product.styleNumber }).from(product)
        .where(and(eq(product.source, "staff"), eq(product.status, "published"),
          inArray(product.styleNumber, products.map(p => p.style)))).limit(1);
      if (live) throw new ProductProblem(`Style ${live.style} is live. Publish the file or remove live styles before saving drafts.`);
    } else {
      await tx.update(product).set({ isNewArrival: false, newArrivalAt: null })
        .where(and(eq(product.source, "staff"), eq(product.isNewArrival, true)));
    }
    for (const p of products) await writeProduct(tx, p, publish, arrival);
  });
}

async function writeProduct(tx: Transaction, p: ProductInput, publish: boolean, arrival?: Date) {
  const values = {
    name: p.name,
    description: p.description,
    departmentSlug: p.department,
    collectionSlugs: p.collections,
    ...(arrival ? { isNewArrival: true, newArrivalAt: arrival } : {}),
    source: "staff",
    status: publish ? ("published" as const) : ("draft" as const),
    updatedAt: new Date(),
  };
  const [row] = await tx
    .insert(product)
    .values({ styleNumber: p.style, ...values })
    .onConflictDoUpdate({ target: product.styleNumber, set: values })
    .returning({ id: product.id });

  for (const v of p.variants) {
    const [other] = await tx
      .select({ style: product.styleNumber })
      .from(variant)
      .innerJoin(product, eq(variant.productId, product.id))
      .where(and(eq(variant.sku, v.sku), ne(variant.productId, row.id), eq(product.source, "staff")));
    if (other) throw new ProductProblem(`SKU ${v.sku} already belongs to style ${other.style}.`);
    const fields = {
      itemFields: v.itemFields, height: v.height, weight: v.weight, dimensions: v.dimensions, inventory: v.inventory,
      productId: row.id, size: v.size ?? null, stone: v.stone ?? null, finish: v.finish ?? null, wholesalePrice: v.price.toFixed(2), active: true, ...(v.stock ? { availability: v.stock } : {}) };
    await tx.insert(variant).values({ sku: v.sku, ...fields }).onConflictDoUpdate({ target: variant.sku, set: fields });
  }
  await tx.update(variant).set({ active: false }).where(and(eq(variant.productId, row.id), notInArray(variant.sku, p.variants.map((v) => v.sku))));
}

export async function setPublished(style: string, published: boolean) {
  await db
    .update(product)
    .set({ status: published ? "published" : "draft", updatedAt: new Date() })
    .where(and(eq(product.styleNumber, style), eq(product.source, "staff")));
}

async function productId(style: string) {
  const [row] = await db.select({ id: product.id }).from(product).where(and(eq(product.styleNumber, style), eq(product.source, "staff")));
  return row?.id;
}

// False if there is no such product or it already has the most photos allowed.
export async function addPhoto(style: string, webp: Buffer) {
  const id = await productId(style);
  if (!id) return false;
  const [{ n }] = await db.select({ n: count() }).from(productImage).where(eq(productImage.productId, id));
  if (n >= MAX_PHOTOS) return false;
  const key = await storeFile("product", "image/webp", webp, "webp");
  await db.insert(productImage).values({ productId: id, storageKey: key, sortOrder: Date.now() % 1_000_000_000 });
  return true;
}

export async function removePhoto(style: string, key: string) {
  const id = await productId(style);
  if (!id) return;
  const gone = await db.delete(productImage).where(and(eq(productImage.productId, id), eq(productImage.storageKey, key))).returning();
  if (gone.length) await deleteStoredFile(key);
}

export async function makeCover(style: string, key: string) {
  const id = await productId(style);
  if (id) await db.update(productImage).set({ sortOrder: -Math.floor(Date.now() / 1000) }).where(and(eq(productImage.productId, id), eq(productImage.storageKey, key)));
}

// Every style number and SKU, for matching photo files by name.
export async function styleCodes() {
  const rows = await db
    .select({ style: product.styleNumber, sku: variant.sku })
    .from(product)
    .leftJoin(variant, eq(variant.productId, product.id))
    .where(eq(product.source, "staff"));
  const codes = new Map<string, string>();
  for (const r of rows) {
    codes.set(r.style.toUpperCase(), r.style);
    if (r.sku) codes.set(r.sku.toUpperCase(), r.style);
  }
  return codes;
}
