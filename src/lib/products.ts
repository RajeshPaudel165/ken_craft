// Product shapes shared by server pages and client components, plus the helpers that
// strip prices for public pages. No data lives here.
import type { ArtKind } from "./site";

export type Variant = { sku: string; size?: string; stone?: string; finish?: string; price: number };
export type Product = {
  style: string;
  name: string;
  description: string;
  department: string;
  collections: string[];
  art: ArtKind;
  isNew: boolean;
  variants: Variant[];
};
// What public pages may see: no prices, ever.
export type PublicProduct = Omit<Product, "variants"> & { variants: Omit<Variant, "price">[] };

export const toPublic = (p: Product): PublicProduct => ({
  ...p,
  variants: p.variants.map((v) => ({ sku: v.sku, size: v.size, stone: v.stone, finish: v.finish })),
});

export const fromPrice = (p: Product) => Math.min(...p.variants.map((x) => x.price));

// Serializable card model shared by server pages and the client browser.
// `from` exists only when the caller passes withPrice (approved buyers).
export type ProductView = {
  style: string;
  name: string;
  art: ArtKind;
  isNew: boolean;
  department: string;
  collections: string[];
  stones: string[];
  finishes: string[];
  skus: string[];
  from?: number;
};

export const toView = (p: Product, withPrice = false): ProductView => ({
  style: p.style,
  name: p.name,
  art: p.art,
  isNew: p.isNew,
  department: p.department,
  collections: p.collections,
  stones: [...new Set(p.variants.flatMap((x) => (x.stone ? [x.stone] : [])))],
  finishes: [...new Set(p.variants.flatMap((x) => (x.finish ? [x.finish] : [])))],
  skus: p.variants.map((x) => x.sku),
  ...(withPrice ? { from: fromPrice(p) } : {}),
});

// Payment terms: database values and the labels buyers see.
export type TermCode = "net30" | "net45" | "cod";
export const termLabel: Record<TermCode, string> = { net30: "Net 30", net45: "Net 45", cod: "COD" };
export const ORDER_MINIMUM = 250; // placeholder until the client confirms
