// Server only: the product list pages read from. Adds the optional local preview
// sample (see scripts/import-sample.mjs) in front of the demo products.
import fs from "node:fs";
import path from "node:path";
import { products as demoProducts, type Product } from "./mock";
import { childDepartments } from "./taxonomy";

function localSample(): Product[] {
  const file = path.join(process.cwd(), ".local-sample", "products.json");
  return fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, "utf8")) as Product[]) : [];
}

export const products: Product[] = [...localSample(), ...demoProducts];

export const findProduct = (style: string) => products.find((p) => p.style === style);

export const productsInDepartment = (slug: string) => {
  const ids = new Set<string>([slug, ...childDepartments(slug).map((d) => d.slug)]);
  return products.filter((p) => ids.has(p.department));
};
export const productsInCollection = (slug: string) => products.filter((p) => p.collections.includes(slug));
export const newArrivalProducts = () => products.filter((p) => p.isNew);
