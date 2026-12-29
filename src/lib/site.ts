export const company = {
  name: "KenCraft",
  legalName: "KenCraft Inc.",
  since: 1984,
  address: ["303 Fifth Ave., Suite 2006", "New York, NY 10016"],
  tollFree: "(800) 536-8695",
  phone: "(212) 686-8695",
  email: "sales@kencraft.com",
  hours: "Mon to Fri 9:00am to 5:00pm",
} as const;

export const navLinks = [
  { label: "Departments", href: "/departments" },
  { label: "Collections", href: "/collections" },
  { label: "New arrivals", href: "/new-arrivals" },
  { label: "Trade shows", href: "/trade-shows" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
] as const;

export type ArtKind =
  | "ring"
  | "pendant"
  | "pearls"
  | "earrings"
  | "chain"
  | "heart"
  | "bracelet";

const photo = (id: string) => ({ src: `/items/${id}.webp`, position: "50% 50%" });

export const quickCategories = [
  { label: "Women", href: "/departments/ladies", photo: photo("LA10492") },
  { label: "Men", href: "/departments/men", photo: photo("BL001") },
  { label: "Anklets", href: "/collections/anklets", photo: photo("CHA129GP") },
  { label: "Chains", href: "/collections/chains", photo: photo("ICE2") },
  { label: "CZ", href: "/collections/cz", photo: photo("CZ30626") },
  { label: "Larimar", href: "/collections/larimar", photo: photo("LA30390") },
  { label: "Opal", href: "/collections/opal", photo: photo("WO30072") },
  { label: "New arrivals", href: "/new-arrivals", photo: photo("EF10132") },
].map(c => ({ ...c, tint: "bg-white" }));

export const productTypes = [
  "Rings",
  "Earrings",
  "Pendants",
  "Chains",
  "Bracelets",
] as const;

export const collectionTiles = [
  ["Women", "departments/ladies", "LA10492", "Rings, earrings and pendants."],
  ["Men", "departments/men", "BL002", "Braided Bali bracelets."],
  ["Larimar", "collections/larimar", "LA40165CZ", "Caribbean blue in silver."],
  ["Blue Opal", "collections/blue-opal", "BO30210AQ", "Ocean-inspired designs."],
  ["White Opal", "collections/white-opal", "WO30072", "Soft flashes of color."],
  ["Italian", "collections/italian", "IT10155-25", "Hoops and bracelets."],
  ["Electroform", "collections/electroform", "EF10132", "Sculptural silhouettes."],
  ["Plain Silver", "collections/plain-silver", "SS20334", "Sterling essentials."],
].map(([title, route, id, blurb]) => ({
  title, href: "/" + route, blurb,
  kind: route.startsWith("departments") ? "Department" : "Collection",
  tile: "bg-surface text-foreground", span: "md:col-span-2",
  photo: { ...photo(id), alt: "", scrim: "bg-gradient-to-r from-white via-white/70 to-transparent" },
}));

export const reasons = [
  {
    title: "Apply once, online.",
    body: "Send your business details and resale certificate in one application. No separate email needed.",
  },
  {
    title: "Net 30, Net 45 or COD.",
    body: "Order on the terms your account is approved for.",
  },
  {
    title: "Every order in one place.",
    body: "Track what you ordered, when, and at what price.",
  },
  { title: "Digital catalogs.", body: "Browse six jewelry collections online, page by page." },
  {
    title: "See us at trade shows.",
    body: "Handle the pieces in person at our booth.",
  },
  {
    title: "Real people in New York.",
    body: "Call our sales team Monday to Friday, 9am to 5pm.",
  },
] as const;

export const steps = [
  { title: "Apply", body: "Tell us about your store and upload your resale certificate." },
  { title: "Get approved", body: "Our team reviews it and emails you when your account is open." },
  { title: "Order", body: "Sign in to see wholesale prices, fill your cart and check out." },
] as const;
