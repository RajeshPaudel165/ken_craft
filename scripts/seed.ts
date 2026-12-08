// Loads departments, collections and the sample products into Postgres.
// Safe to run more than once: rows are matched on slug, style number and SKU.
//
//   npm run db:seed            only if the catalog is empty (runs on every Vercel build)
//   npm run db:seed -- --force overwrite the sample products again
//
// Replace the sample products with KenCraft's real catalog (admin Excel import) before launch.
import "./load-env";
import { sql } from "drizzle-orm";
import { db } from "../src/db";
import { collection, department, product, productCollection, variant } from "../src/db/schema";
import { products } from "../src/lib/mock";
import { collections, departments } from "../src/lib/taxonomy";

async function main() {
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(product);
  if (n > 0 && !process.argv.includes("--force")) {
    console.log(`Catalog already has ${n} products; skipping seed (use --force to reload the samples).`);
    return;
  }
  const deptIds = new Map<string, string>();
  // Parents first so children can point at them.
  const ordered = [...departments].sort((a, b) => Number("parent" in a) - Number("parent" in b));
  for (const [i, d] of ordered.entries()) {
    const [row] = await db
      .insert(department)
      .values({ name: d.name, slug: d.slug, sortOrder: i, parentId: "parent" in d ? deptIds.get(d.parent) : null })
      .onConflictDoUpdate({ target: department.slug, set: { name: d.name, sortOrder: i } })
      .returning({ id: department.id });
    deptIds.set(d.slug, row.id);
  }

  const collIds = new Map<string, string>();
  for (const [i, c] of collections.entries()) {
    const [row] = await db
      .insert(collection)
      .values({ name: c.name, slug: c.slug, sortOrder: i })
      .onConflictDoUpdate({ target: collection.slug, set: { name: c.name, sortOrder: i } })
      .returning({ id: collection.id });
    collIds.set(c.slug, row.id);
  }

  for (const p of products) {
    const values = {
      styleNumber: p.style,
      name: p.name,
      description: p.description,
      departmentId: deptIds.get(p.department) ?? null,
      art: p.art,
      status: "published" as const,
      isNewArrival: p.isNew,
      newArrivalAt: p.isNew ? new Date() : null,
    };
    const [row] = await db
      .insert(product)
      .values(values)
      .onConflictDoUpdate({ target: product.styleNumber, set: { ...values, updatedAt: sql`now()` } })
      .returning({ id: product.id });
    for (const v of p.variants) {
      const vals = { productId: row.id, sku: v.sku, size: v.size, stone: v.stone, finish: v.finish, wholesalePrice: v.price.toFixed(2) };
      await db.insert(variant).values(vals).onConflictDoUpdate({ target: variant.sku, set: vals });
    }
    for (const slug of p.collections) {
      const collectionId = collIds.get(slug);
      if (collectionId) await db.insert(productCollection).values({ productId: row.id, collectionId }).onConflictDoNothing();
    }
  }
  console.log(`Seeded ${departments.length} departments, ${collections.length} collections, ${products.length} products.`);
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
