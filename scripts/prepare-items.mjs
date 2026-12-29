// Run with node --import ./tests/loader.mjs scripts/prepare-items.mjs
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { readSheet } from "@/lib/sheet";
import { parseImport } from "@/lib/product-input";

const root = "New Item/Images";
const workbook = fs.readFileSync("New Item/Ken Craft - Consolidated Item Info.xlsx");
const { products, errors } = parseImport(readSheet(workbook));
if (errors.length) throw new Error(errors.join("\n"));
const photos = new Map();
fs.mkdirSync("public/items", { recursive: true });
for (const file of fs.readdirSync(root, { recursive: true }).sort()) {
  if (!/\.jpe?g$/i.test(file)) continue;
  const id = path.parse(file).name.toUpperCase();
  if (photos.has(id)) throw new Error("Duplicate photo " + id);
  const url = "/items/" + id + ".webp";
  photos.set(id, url);
  await sharp(path.join(root, file)).rotate().resize(1200, 1200, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 88 }).toFile("public" + url);
}
const prices = {};
const catalog = products.map(({style, name, description, department, collections, variants}) => {
  const id = style.toUpperCase();
  const images = [id, id + "-1", id + "-2"].map(key => photos.get(key)).filter(Boolean);
  if (!images.length) console.warn("Missing photo:", style);
  return {
    style, name, description, department, collections, images,
    variants: variants.map(({sku, size, finish, stone, dimensions, weight, price}) => {
      prices[sku] = price;
      return {sku, size, finish, stone, dimensions, weight};
    }),
  };
});
fs.mkdirSync(".data", { recursive: true });
fs.writeFileSync(".data/item-prices.json", JSON.stringify(prices), {mode: 0o600});
fs.writeFileSync("src/lib/items.json", JSON.stringify(catalog, null, 2) + "\n");
console.log(products.length, "styles,", Object.keys(prices).length, "items,", photos.size, "photos");
