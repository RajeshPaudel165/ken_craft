// Demo data used until Postgres is connected. Replace these helpers with
// Drizzle queries; page code should not need to change shape.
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
  variants: p.variants.map((v) => ({ sku: v.sku, size: v.size, stone: v.stone, finish: v.finish })),
});

export const findProduct = (style: string) => products.find((p) => p.style === style);

export const productsInDepartment = (slug: string) => {
  const ids = new Set<string>([slug, ...childDepartments(slug).map((d) => d.slug)]);
  return products.filter((p) => ids.has(p.department));
};
export const productsInCollection = (slug: string) => products.filter((p) => p.collections.includes(slug));
export const newArrivalProducts = () => products.filter((p) => p.isNew);
export const fromPrice = (p: Product) => Math.min(...p.variants.map((x) => x.price));

// ---------- buyers, orders, staff (demo) ----------
export type PaymentTerm = "Net 30" | "Net 45" | "COD";
export const ORDER_MINIMUM = 250; // placeholder until the client confirms

export const demoBuyer = {
  company: "Harbor Street Jewelers",
  user: "Dana Whitfield",
  email: "dana@harborstreet.example",
  terms: ["Net 30", "COD"] as PaymentTerm[],
  address: { line1: "48 Harbor St.", city: "Portland", state: "ME", postalCode: "04101", country: "US" },
};

export const buyerOrders = [
  { id: "10042", date: "2026-11-18", terms: "Net 30" as PaymentTerm, status: "Printed", lines: [{ sku: "KC1002-7", name: "Opal Halo Ring", qty: 12, price: 18 }, { sku: "KC1003-4", name: "CZ Stud Earrings", qty: 24, price: 6.75 }] },
  { id: "10031", date: "2026-10-29", terms: "COD" as PaymentTerm, status: "Acknowledged", lines: [{ sku: "KC1007-20", name: "Rope Chain", qty: 10, price: 31 }] },
  { id: "10017", date: "2026-09-30", terms: "Net 30" as PaymentTerm, status: "Printed", lines: [{ sku: "KC1011-18", name: "Opal Pendant", qty: 20, price: 18 }] },
];

export const orderTotal = (lines: { qty: number; price: number }[]) =>
  lines.reduce((sum, l) => sum + l.qty * l.price, 0);

export type AccountStatus = "pending" | "approved" | "declined";
export const applications = [
  { id: "a1", company: "Coastal Gems LLC", contact: "Maria Lopez", email: "maria@coastalgems.example", phone: "(305) 555-0141", city: "Miami, FL", status: "pending" as AccountStatus, submitted: "2026-12-01", certificate: "resale-certificate.pdf" },
  { id: "a2", company: "Pine & Silver", contact: "Tom Hale", email: "tom@pineandsilver.example", phone: "(802) 555-0188", city: "Burlington, VT", status: "pending" as AccountStatus, submitted: "2026-11-29", certificate: "vt-resale.jpg" },
  { id: "a3", company: "Harbor Street Jewelers", contact: "Dana Whitfield", email: "dana@harborstreet.example", phone: "(207) 555-0119", city: "Portland, ME", status: "approved" as AccountStatus, submitted: "2026-06-12", certificate: "harbor-st.pdf" },
  { id: "a4", company: "Quick Trinkets", contact: "Lee Park", email: "lee@quicktrinkets.example", phone: "(213) 555-0102", city: "Los Angeles, CA", status: "declined" as AccountStatus, submitted: "2026-11-02", certificate: "cert.png" },
];

export const staffMembers = [
  { id: "s1", name: "Ken R.", email: "ken@kencraft.example", role: "manager" },
  { id: "s2", name: "Priya S.", email: "priya@kencraft.example", role: "account" },
  { id: "s3", name: "Marcus T.", email: "marcus@kencraft.example", role: "catalog" },
  { id: "s4", name: "Elena V.", email: "elena@kencraft.example", role: "order" },
];

export const auditEntries = [
  { at: "2026-12-02 09:14", who: "Priya S.", action: "approved account", record: "Harbor Street Jewelers" },
  { at: "2026-12-02 09:02", who: "Priya S.", action: "viewed resale certificate", record: "Coastal Gems LLC" },
  { at: "2026-12-01 16:40", who: "Marcus T.", action: "published product", record: "KC1009" },
  { at: "2026-12-01 16:31", who: "Marcus T.", action: "imported Excel (48 rows)", record: "catalog" },
  { at: "2026-12-01 11:05", who: "Elena V.", action: "printed order", record: "#10042" },
  { at: "2026-11-30 10:20", who: "Ken R.", action: "changed role to order", record: "Elena V." },
];

export const tradeShows = [
  { name: "[SHOW NAME]", dates: "[DATES]", venue: "[VENUE, CITY]", booth: "[NUMBER]" },
];

export const faqs = [
  { q: "Do you sell to the public?", a: "No. KenCraft is wholesale only. We sell to retailers with a valid resale certificate." },
  { q: "How do I get wholesale prices?", a: "Apply for a wholesale account. Once our team approves your application, you can sign in and see prices." },
  { q: "What payment terms are available?", a: "Approved accounts can be set up for Net 30, Net 45 or COD. Your available terms are shown at checkout." },
  { q: "Is there an order minimum?", a: `Yes. The minimum is $${ORDER_MINIMUM} per order. [CONFIRM ORDER MINIMUM]` },
  { q: "What is sterling silver?", a: "Sterling silver is 92.5% pure silver, marked 925. [ADD KENCRAFT'S QUALITY DETAILS: stamping, plating, nickel-free, warranty.]" },
  { q: "Can I see you in person?", a: "Yes. We exhibit at trade shows. See the trade shows page for the next one." },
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

// Starting cart for the demo; real carts will live in cart / cart_item.
export const demoCart = [
  { sku: "KC1002-7", name: "Opal Halo Ring", detail: "Size 7 · Opal · Rhodium", qty: 12, price: 18 },
  { sku: "KC1003-4", name: "CZ Stud Earrings", detail: "4mm · CZ · Rhodium", qty: 24, price: 6.75 },
  { sku: "KC1007-20", name: 'Rope Chain', detail: '20" · Polished', qty: 6, price: 31 },
];

// Look up the drawing for a SKU (cart lines, order lines, admin tables).
export const thumbFor = (sku: string): { art: ArtKind; collection?: string } => {
  const p = products.find((x) => x.variants.some((v) => v.sku === sku));
  return { art: p?.art ?? "ring", collection: p?.collections[0] };
};
