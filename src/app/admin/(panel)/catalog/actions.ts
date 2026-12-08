"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { recordAudit } from "@/lib/audit";
import { requireSection } from "@/lib/auth/guard";
import { CATALOG_TAG } from "@/lib/catalog";
import { MAX_UPLOAD, preparePhoto } from "@/lib/files";
import { parseImport, productSchema } from "@/lib/product-input";
import { addPhoto, makeCover, ProductProblem, readProducts, removePhoto, saveProduct, setPublished, styleCodes } from "@/lib/products-db";
import { MAX_ROWS, readSheet } from "@/lib/sheet";

// Server actions can be called directly, so each one checks the staff role itself.

const files = (formData: FormData, name: string) => formData.getAll(name).filter((f): f is File => f instanceof File && f.size > 0);

async function attach(style: string, uploads: File[]) {
  const skipped: string[] = [];
  for (const file of uploads) {
    const webp = file.size <= MAX_UPLOAD ? await preparePhoto(Buffer.from(await file.arrayBuffer())) : null;
    if (!webp || !(await addPhoto(style, webp))) skipped.push(file.name);
  }
  return skipped;
}

export type ProductState = { error?: string; saved?: string; note?: string };

export async function saveProductAction(formData: FormData): Promise<ProductState> {
  const session = await requireSection("catalog");
  const column = (name: string) => formData.getAll(name).map(String);
  const [sku, size, stone, finish, price, stock] = ["sku", "size", "stone", "finish", "price", "stock"].map(column);
  const parsed = productSchema.safeParse({
    style: formData.get("style") ?? "",
    name: formData.get("name") ?? "",
    description: formData.get("description") ?? "",
    department: formData.get("department") ?? "",
    collections: column("collections"),
    isNew: formData.get("isNew") === "on",
    variants: sku
      .map((s, i) => ({ sku: s, size: size[i] ?? "", stone: stone[i] ?? "", finish: finish[i] ?? "", price: price[i] ?? "", stock: stock[i] || undefined }))
      // A row left blank is ignored; the stock list always has a value, so it does not count.
      .filter((v) => [v.sku, v.size, v.stone, v.finish, v.price].some((x) => x.trim())),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const product = parsed.data;
  const editing = String(formData.get("editing") ?? "");
  if (editing && editing !== product.style) return { error: "The style number cannot be changed." };
  if (!editing && (await readProducts({ style: product.style })).length) return { error: "That style number already exists. Edit it from the catalog list." };

  const publish = formData.get("publish") === "1";
  try {
    await saveProduct(product, publish);
  } catch (e) {
    if (e instanceof ProductProblem) return { error: e.message };
    throw e;
  }
  const skipped = await attach(product.style, files(formData, "photos"));
  await recordAudit(session, publish ? "published product" : "saved product draft", "product", product.style, product.style);
  updateTag(CATALOG_TAG);
  return {
    saved: product.style,
    note: skipped.length ? `Not added (use JPG, PNG or WebP under 5 MB, up to 8 photos): ${skipped.join(", ")}` : undefined,
  };
}

const style = z.string().min(1).max(40);

export async function setPublishedAction(formData: FormData) {
  const session = await requireSection("catalog");
  const code = style.safeParse(formData.get("style"));
  if (!code.success) return;
  const publish = formData.get("publish") === "1";
  await setPublished(code.data, publish);
  await recordAudit(session, publish ? "published product" : "unpublished product", "product", code.data, code.data);
  updateTag(CATALOG_TAG);
}

export async function photoAction(formData: FormData) {
  await requireSection("catalog");
  const parsed = z.object({ style, key: z.string().max(80), what: z.enum(["cover", "remove"]) }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return;
  const { what, key } = parsed.data;
  await (what === "cover" ? makeCover : removePhoto)(parsed.data.style, key);
  updateTag(CATALOG_TAG);
}

export type ImportState = { error?: string; errors?: string[]; rows?: { style: string; name: string; skus: number; exists: boolean }[]; done?: string };

// The same file is sent twice: first to preview, then to save.
export async function importAction(formData: FormData): Promise<ImportState> {
  const session = await requireSection("catalog");
  const [file] = files(formData, "file");
  if (!file) return { error: "Choose an .xlsx or .csv file." };
  if (file.size > MAX_UPLOAD) return { error: "That file is over 5 MB." };

  let sheet: string[][];
  try {
    sheet = readSheet(Buffer.from(await file.arrayBuffer()));
  } catch {
    return { error: "That file could not be read. Save it as .xlsx or .csv and try again." };
  }
  if (sheet.length > MAX_ROWS) return { error: `Import at most ${MAX_ROWS} rows at a time.` };
  const { products, errors } = parseImport(sheet);
  const existing = new Set((await readProducts()).map((p) => p.style));
  const rows = products.map((p) => ({ style: p.style, name: p.name, skus: p.variants.length, exists: existing.has(p.style) }));

  if (formData.get("mode") !== "save") return { rows, errors };
  if (errors.length) return { rows, errors, error: "Fix the rows below, then import again. Nothing was saved." };

  const publish = formData.get("publish") === "on";
  let saved = 0;
  try {
    for (const p of products) {
      await saveProduct(p, publish);
      saved++;
    }
  } catch (e) {
    if (!(e instanceof ProductProblem)) throw e;
    updateTag(CATALOG_TAG);
    return { rows, error: `${e.message} ${saved} products before it were saved.` };
  }
  await recordAudit(session, `imported ${saved} products`, "product", "import", file.name.slice(0, 80));
  updateTag(CATALOG_TAG);
  return { done: `${saved} products ${publish ? "published" : "saved as drafts"}.` };
}

// Photo files named after a style or SKU, e.g. KC1234_1.jpg.
export async function photoImportAction(formData: FormData): Promise<ImportState> {
  await requireSection("catalog");
  const uploads = files(formData, "photos").sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
  if (!uploads.length) return { error: "Choose some photos." };
  const codes = await styleCodes();
  const unmatched: string[] = [];
  let added = 0;
  for (const file of uploads) {
    const base = file.name.replace(/\.[^.]+$/, "").toUpperCase();
    const code = codes.get(base) ?? codes.get(base.replace(/[_ ]\(?\d{1,2}\)?$/, ""));
    if (!code || (await attach(code, [file])).length) unmatched.push(file.name);
    else added++;
  }
  if (added) updateTag(CATALOG_TAG);
  return { done: `${added} photos added.`, errors: unmatched.map((n) => `${n}: no matching product, or not a usable photo.`) };
}
