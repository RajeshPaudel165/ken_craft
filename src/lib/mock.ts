// Demo data used until Postgres is connected. Replace these helpers with
// Drizzle queries; page code should not need to change shape.
import type { ArtKind } from "./site";

export type Variant = { height?: string; weight?: string; dimensions?: string; inventory?: number; sku: string; size?: string; stone?: string; finish?: string; price: number; stock?: "made" | "out" };
export type Product = {
  style: string;
  name: string;
  description: string;
  department: string;
  collections: string[];
  art: ArtKind;
  isNew: boolean;
  variants: Variant[];
  images?: string[]; // real product photos; stock placeholders are used without them
  keywords?: string;
};
// What public pages may see: no prices, ever.
export type PublicProduct = Omit<Product, "variants"> & { variants: Omit<Variant, "price">[] };

import { collections, departments, childDepartments, findCollection, findDepartment, topDepartments } from "./taxonomy";
export { collections, departments, childDepartments, findCollection, findDepartment, topDepartments };

const v = (sku: string, size: string | undefined, stone: string | undefined, finish: string | undefined, price: number): Variant => ({
  sku, size, stone, finish, price,
});

export const products: Product[] = [
  { style: "KC1001", name: "Larimar Wave Pendant", description: "Oval larimar cabochon in a polished sterling bezel on a cable chain.", department: "ladies-pendants", collections: ["larimar"], art: "pendant", isNew: true,
    variants: [v("KC1001-16", '16"', "Larimar", "Rhodium", 24.5), v("KC1001-18", '18"', "Larimar", "Rhodium", 25.5)] },
  { style: "KC1002", name: "Opal Halo Ring", description: "Lab opal center stone with a cubic zirconia halo.", department: "ladies-rings", collections: ["opal", "cz"], art: "ring", isNew: true,
    variants: [v("KC1002-6", "6", "Opal", "Rhodium", 18), v("KC1002-7", "7", "Opal", "Rhodium", 18), v("KC1002-8", "8", "Opal", "Rhodium", 18)] },
  { style: "KC1003", name: "CZ Stud Earrings", description: "Round brilliant CZ studs with push backs.", department: "ladies-earrings", collections: ["cz"], art: "pearls", isNew: true,
    variants: [v("KC1003-4", "4mm", "CZ", "Rhodium", 6.75), v("KC1003-6", "6mm", "CZ", "Rhodium", 8.25)] },
  { style: "KC1004", name: "Polished Hoop Earrings", description: "Classic high-polish hoops.", department: "ladies-earrings", collections: [], art: "earrings", isNew: false,
    variants: [v("KC1004-20", "20mm", undefined, "Polished", 9.5), v("KC1004-30", "30mm", undefined, "Polished", 12.5)] },
  { style: "KC1005", name: "Heart Locket", description: "Small heart locket sized for kids.", department: "kids", collections: [], art: "heart", isNew: false,
    variants: [v("KC1005-14", '14"', undefined, "Polished", 14), v("KC1005-16", '16"', undefined, "Polished", 15)] },
  { style: "KC1006", name: "Signet Ring", description: "Heavy flat-top signet ring for men.", department: "men-rings", collections: [], art: "ring", isNew: false,
    variants: [v("KC1006-9", "9", undefined, "Oxidized", 32), v("KC1006-10", "10", undefined, "Oxidized", 32), v("KC1006-11", "11", undefined, "Oxidized", 33)] },
  { style: "KC1007", name: "Rope Chain", description: "Diamond-cut rope chain with lobster clasp.", department: "chain", collections: [], art: "chain", isNew: false,
    variants: [v("KC1007-18", '18"', undefined, "Polished", 28), v("KC1007-20", '20"', undefined, "Polished", 31), v("KC1007-24", '24"', undefined, "Polished", 36)] },
  { style: "KC1008", name: "Box Chain", description: "Square-link box chain with spring ring clasp.", department: "chain", collections: [], art: "chain", isNew: false,
    variants: [v("KC1008-18", '18"', undefined, "Polished", 19), v("KC1008-20", '20"', undefined, "Polished", 21)] },
  { style: "KC1009", name: "CZ Tennis Bracelet", description: "Single row of prong-set CZ stones.", department: "ladies-bracelets", collections: ["cz"], art: "bracelet", isNew: true,
    variants: [v("KC1009-7", '7"', "CZ", "Rhodium", 38), v("KC1009-75", '7.5"', "CZ", "Rhodium", 39)] },
  { style: "KC1010", name: "Larimar Drop Earrings", description: "Teardrop larimar stones on French wires.", department: "ladies-earrings", collections: ["larimar"], art: "earrings", isNew: false,
    variants: [v("KC1010-1", "One size", "Larimar", "Rhodium", 16.5)] },
  { style: "KC1011", name: "Opal Pendant", description: "Round lab opal in a scalloped setting.", department: "ladies-pendants", collections: ["opal"], art: "pendant", isNew: false,
    variants: [v("KC1011-16", '16"', "Opal", "Polished", 17), v("KC1011-18", '18"', "Opal", "Polished", 18)] },
  { style: "KC1012", name: "Curb Bracelet", description: "Heavy curb link bracelet for men.", department: "men-bracelets", collections: [], art: "bracelet", isNew: false,
    variants: [v("KC1012-8", '8"', undefined, "Polished", 44), v("KC1012-9", '9"', undefined, "Polished", 46)] },
];

export const toPublic = (p: Product): PublicProduct => ({
  ...p,
  variants: p.variants.map((v) => ({ sku: v.sku, size: v.size, stone: v.stone, finish: v.finish, height: v.height, weight: v.weight, dimensions: v.dimensions })),
});

export function fromPrice(p: Product) {
  const prices = p.variants.map(v => v.price).filter(price => price > 0);
  return prices.length ? Math.min(...prices) : undefined;
}

// ---------- ordering ----------
export const ORDER_MINIMUM = 500;

export const tradeShows = [
  { name: "JIS", dates: "March 8–10", city: "Miami, FL", venue: "Miami Beach Convention Center", booth: "459", services: "Cash & Carry", photo: "KOR746LAR" },
  { name: "JCK", dates: "May 29 – June 1", city: "Las Vegas, NV", venue: "The Venetian Expo", booth: "46107", services: "Cash & Carry · Order Writing", photo: "1" },
  { name: "ASD", dates: "August 25–27", city: "Las Vegas, NV", venue: "Las Vegas Convention Center", booth: null, services: "Cash & Carry", photo: "010102" },
  { name: "JIS", dates: "October 16–19", city: "Miami, FL", venue: "Miami Beach Convention Center", booth: "459", services: "Cash & Carry", photo: "small-5" },
];

export const faqs = [
  { q: "Do you sell to the public?", a: "No. KenCraft is wholesale only. We sell to retailers with a valid resale certificate." },
  { q: "How do I get wholesale prices?", a: "Apply for a wholesale account. Once our team approves your application, you can sign in and see prices." },
  { q: "What payment terms are available?", a: "Approved accounts can be set up for Net 30, Net 45 or COD. Your available terms are shown at checkout." },
  { q: "Is there an order minimum?", a: `Yes. The minimum is $${ORDER_MINIMUM} per order.` },
  { q: "What is sterling silver?", a: "Sterling silver is 92.5% pure silver, marked 925." },
  { q: "Can I see you in person?", a: "Yes. We exhibit at trade shows. See our trade show calendar for dates and locations." },
];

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
  image?: string;
  from?: number;
  quote?: boolean;
  quickSku?: string; // set when there is only one SKU, so the card can add it directly
  stock?: "made" | "out"; // when every SKU is the same; buyers only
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
  image: p.images?.[0],
  ...(withPrice
    ? {
        from: fromPrice(p),
        quote: !p.variants.some(v => v.price > 0),
        stock: p.variants.every((x) => x.stock === p.variants[0].stock) ? p.variants[0].stock : undefined,
        ...(p.variants.length === 1 && p.variants[0].price > 0 && p.variants[0].stock !== "out" ? { quickSku: p.variants[0].sku } : {}),
      }
    : {}),
});

// Look up the drawing for a SKU (cart lines, order lines, admin tables).
export const thumbFor = (sku: string): { art: ArtKind; collection?: string } => {
  const p = products.find((x) => x.variants.some((v) => v.sku === sku));
  return { art: p?.art ?? "ring", collection: p?.collections[0] };
};
