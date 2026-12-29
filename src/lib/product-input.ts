// What a product must look like, whether typed into the form or imported from a sheet.
import { readItems } from "./item-info";
import { z } from "zod";
import { collections, departments } from "./taxonomy";

// Style numbers and SKUs appear in web addresses.
const code = (label: string) =>
  z.string().trim().min(1, `${label} is missing.`).max(40, `${label} is too long.`)
    .regex(/^[A-Za-z0-9][A-Za-z0-9._+-]*$/, `${label} may only use letters, numbers, dot, plus, dash and underscore.`);
const option = z.string().trim().max(40).transform((s) => s || undefined);

export const variantSchema = z.object({
  itemFields: z.record(z.string(), z.string()).optional(),
  sku: code("SKU"),
  height: option.optional(),
  weight: option.optional(),
  dimensions: z.string().trim().max(120).optional(),
  inventory: z.string().regex(/^\d+$/, "Inventory must be a non-negative whole number.").transform(Number).pipe(z.number().max(2147483647)).optional(),
  size: option,
  stone: option,
  finish: option,
  price: z.string().trim().regex(/^\$?\d{1,6}(\.\d{1,2})?$/, "Price must be a number such as 12.50.")
    .transform((s) => Number(s.replace("$", "")))
    .refine((n) => n > 0, "Price must be more than zero."),
  // Left out (a sheet without the column) means: keep what is saved.
  stock: z.enum(["in", "made", "out"], "Stock must be in stock, made to order or out of stock.").optional(),
});

const stockWords: Record<string, string> = { "in": "in", "in stock": "in", "made": "made", "made to order": "made", "out": "out", "out of stock": "out" };

export const productSchema = z.object({
  style: code("Style number"),
  name: z.string().trim().min(1, "Name is missing.").max(160),
  description: z.string().trim().max(2000),
  department: z.string().refine((s) => departments.some((d) => d.slug === s), "Unknown department."),
  collections: z.array(z.string().refine((s) => collections.some((c) => c.slug === s), "Unknown collection.")),

  variants: z.array(variantSchema).min(1, "Add at least one SKU with a price.").max(60)
    .refine((v) => new Set(v.map((x) => x.sku.toUpperCase())).size === v.length, "The same SKU is listed twice."),
});

export type ProductInput = z.infer<typeof productSchema>;

export const importColumns = ["style_number", "name", "description", "category", "collections", "sku", "size", "stone", "finish", "price", "inventory", "height", "weight", "dimensions", "stock"] as const;

// Accepts the department's code ("ladies-rings") or its names ("Ladies Rings").
function departmentSlug(value: string) {
  const v = value.trim().toLowerCase().replace(/[\s_>/-]+/g, "-").replace(/^women(?=-|$)/, "ladies");
  const found = departments.find((d) => d.slug === v || ("parent" in d ? `${d.parent}-${d.name.toLowerCase()}` : d.name.toLowerCase()) === v);
  return found?.slug ?? value.trim();
}

// One row per SKU; rows with the same style number make one product.
export function parseImport(rows: string[][]): { products: ProductInput[]; errors: string[] } {
  if (rows[0]?.some(h => h.trim().toLowerCase() === "item #") && rows[0].some(h => h.trim().toLowerCase() === "item description")) return readItems(rows);
  const aliases = new Map(Object.entries({
    category: "department", price: "wholesale_price", sku_id: "sku", dimension: "dimensions",
  }));
  const header = (rows[0] ?? []).map((h) => h.trim().toLowerCase().replace(/\s+/g, "_")).map(h => aliases.get(h) ?? h);
  if (new Set(header.filter(Boolean)).size !== header.filter(Boolean).length)
    return { products: [], errors: ["Duplicate column. Use only one heading per field."] };
  const missing = ["department", "sku", "wholesale_price"].filter((c) => !header.includes(c));
  if (missing.length) return { products: [], errors: [`The first row must name the columns. Missing: ${missing.join(", ")}. Optional style_number defaults to SKU.`] };

  const errors: string[] = [];
  const styles = new Map<string, { line: number; raw: Record<string, unknown> & { variants: object[] } }>();
  rows.slice(1).forEach((row, i) => {
    if (row.every((c) => !c.trim())) return;
    const get = (column: string) => (row[header.indexOf(column)] ?? "").trim();
    const style = get("style_number") || get("sku");
    const key = style.toUpperCase();
    const entry = styles.get(key) ?? {
      line: i + 2,
      raw: {
        style,
        name: get("name") || get("description").slice(0, 160) || style,
        description: get("description"),
        department: departmentSlug(get("department")),
        collections: get("collections").split(/[,;|]/).map((c) => c.trim().toLowerCase()).filter(Boolean),

        variants: [],
      },
    };
    if (get("department") && departmentSlug(get("department")) !== entry.raw.department)
      errors.push(`Row ${i + 2}: All SKUs for ${style} must share one category.`);
    const inventory = get("inventory") || undefined;
    entry.raw.variants.push({
      height: get("height") || undefined,
      weight: get("weight") || undefined,
      dimensions: get("dimensions") || undefined,
      inventory,
      sku: get("sku"), size: get("size"), stone: get("stone"), finish: get("finish"), price: get("wholesale_price"), stock: get("stock") ? (stockWords[get("stock").toLowerCase()] ?? get("stock")) : inventory === undefined ? undefined : Number(inventory) ? "in" : "out",
    });
    styles.set(key, entry);
  });

  const products: ProductInput[] = [];

  const skus = new Set<string>();
  for (const { line, raw } of styles.values()) {
    const parsed = productSchema.safeParse(raw);
    if (!parsed.success) {
      errors.push(`Row ${line} (${raw.style || "no style number"}): ${parsed.error.issues[0].message}`);
      continue;
    }
    const clash = parsed.data.variants.find((v) => skus.has(v.sku.toUpperCase()));
    if (clash) errors.push(`Row ${line}: SKU ${clash.sku} is used by another style in this file.`);
    else {
      parsed.data.variants.forEach((v) => skus.add(v.sku.toUpperCase()));
      products.push(parsed.data);
    }
  }
  if (!products.length && !errors.length) errors.push("The file has no product rows.");
  return { products, errors };
}
