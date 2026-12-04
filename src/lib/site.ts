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
  { label: "Catalogs", href: "/catalogs" },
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

export const quickCategories = [
  { label: "Ladies", href: "/departments/ladies", tint: "bg-ladies", photo: { src: "/photos/bracelet-hearts-white.jpg", position: "50% 50%" } },
  { label: "Men", href: "/departments/men", tint: "bg-men", photo: { src: "/photos/ring-cluster-dark.jpg", position: "55% 50%" } },
  { label: "Kids", href: "/departments/kids", tint: "bg-kids", photo: { src: "/photos/ring-pedestal-cream.jpg", position: "60% 62%" } },
  { label: "Chain", href: "/departments/chain", tint: "bg-chains", photo: { src: "/photos/chain-links-grey.jpg", position: "50% 20%" } },
  { label: "CZ", href: "/collections/cz", tint: "bg-cz", photo: { src: "/photos/cz-wreath-black.jpg", position: "50% 55%" } },
  { label: "Larimar", href: "/collections/larimar", tint: "bg-larimar", photo: { src: "/photos/larimar-pendant.jpg", position: "50% 65%" } },
  { label: "Opal", href: "/collections/opal", tint: "bg-opal", photo: { src: "/photos/ring-sapphire-white.jpg", position: "55% 50%" } },
  { label: "New arrivals", href: "/new-arrivals", tint: "bg-larimar", photo: { src: "/photos/hoops-blue.jpg", position: "50% 50%" } },
] as const satisfies readonly {
  label: string;
  href: string;
  tint: string;
  photo: { src: string; position: string };
}[];

export const productTypes = [
  "Rings",
  "Earrings",
  "Pendants",
  "Chains",
  "Bracelets",
] as const;

export const collectionTiles = [
  {
    kind: "Collection",
    title: "Larimar",
    blurb: "Pendants, rings and earrings set with larimar stone.",
    href: "/collections/larimar",
    art: "pendant",
    tile: "bg-larimar text-[#0e3a4a]",
    span: "md:col-span-2 md:row-span-2",
    cta: "Preview the collection",
    photo: {
      src: "/photos/larimar-pendant.jpg",
      alt: "Larimar pendant in a sterling silver setting on a silver chain",
      position: "50% 70%",
      scrim: "bg-gradient-to-r from-larimar via-larimar/60 to-transparent",
    },
  },
  {
    kind: "Collection",
    title: "Opal",
    blurb: "Rings and pendants set with opal.",
    href: "/collections/opal",
    art: "ring",
    tile: "bg-opal text-[#2f1f4a]",
    span: "md:col-span-2",
    photo: {
      src: "/photos/ring-sapphire-white.jpg",
      alt: "Silver halo ring with a blue stone",
      position: "70% 50%",
      scrim: "bg-gradient-to-r from-opal via-opal/60 to-transparent",
    },
  },
  {
    kind: "Collection",
    title: "CZ",
    blurb: "Cubic zirconia set in sterling silver.",
    href: "/collections/cz",
    art: "pearls",
    tile: "bg-cz text-white",
    span: "",
    photo: {
      src: "/photos/cz-wreath-black.jpg",
      alt: "Pair of cubic zirconia leaf-wreath pieces on black satin",
      position: "50% 65%",
      scrim: "bg-gradient-to-b from-black/85 via-black/35 to-transparent",
    },
  },
  {
    kind: "Department",
    title: "Men",
    blurb: "Signet rings, chains and bracelets.",
    href: "/departments/men",
    art: "ring",
    tile: "bg-men text-white",
    span: "",
    photo: {
      src: "/photos/ring-cluster-dark.jpg",
      alt: "Heavy silver cluster ring on a dark surface",
      position: "65% 50%",
      scrim: "bg-gradient-to-b from-men/90 via-men/40 to-transparent",
    },
  },
  {
    kind: "Department",
    title: "Ladies",
    blurb: "Rings, earrings, pendants and bracelets.",
    href: "/departments/ladies",
    art: "earrings",
    tile: "bg-ladies text-[#5a2a1f]",
    span: "",
    photo: {
      src: "/photos/bracelet-hearts-white.jpg",
      alt: "Silver bracelet with hearts and pink stones",
      position: "50% 55%",
      scrim: "bg-gradient-to-r from-ladies via-ladies/60 to-transparent",
    },
  },
  {
    kind: "Department",
    title: "Kids",
    blurb: "Smaller pieces for younger customers.",
    href: "/departments/kids",
    art: "heart",
    tile: "bg-kids text-[#5a4300]",
    span: "",
    photo: {
      src: "/photos/ring-pedestal-cream.jpg",
      alt: "Delicate silver ring on a cream pedestal",
      position: "50% 62%",
      scrim: "bg-gradient-to-b from-kids/90 via-kids/40 to-transparent",
    },
  },
  {
    kind: "Department",
    title: "Chains",
    blurb: "Sterling chains in a range of styles and lengths.",
    href: "/departments/chain",
    art: "chain",
    tile: "bg-chains text-foreground",
    span: "md:col-span-2",
    cta: "Preview chains",
    photo: {
      src: "/photos/pendant-chain-white.jpg",
      alt: "Sterling silver box chain with a halo-set pendant",
      position: "50% 30%",
      scrim: "bg-gradient-to-r from-chains via-chains/60 to-transparent",
    },
  },
] as const satisfies readonly {
  kind: string;
  title: string;
  blurb: string;
  href: string;
  art: ArtKind;
  tile: string;
  span: string;
  cta?: string;
  photo: { src: string; alt: string; position: string; scrim: string };
}[];

// Placeholder cards until the product database and photos exist.
export const newArrivals = [
  { type: "Ring", art: "ring", tint: "bg-larimar", photo: { src: "/photos/ring-stones-white.jpg", alt: "Silver stone-set ring", position: "50% 50%" } },
  { type: "Bracelet", art: "bracelet", tint: "bg-opal", photo: { src: "/photos/chain-links-grey.jpg", alt: "Heavy silver link bracelet", position: "50% 20%" } },
  { type: "Earrings", art: "earrings", tint: "bg-ladies", photo: { src: "/photos/hoops-blue.jpg", alt: "Silver cable hoops", position: "50% 50%" } },
  { type: "Pendant", art: "pendant", tint: "bg-larimar", photo: { src: "/photos/pendant-chain-white.jpg", alt: "Silver chain with a halo-set pendant", position: "50% 80%" } },
] as const satisfies readonly {
  type: string;
  art: ArtKind;
  tint: string;
  photo: { src: string; alt: string; position: string };
}[];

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
  {
    title: "PDF catalogs.",
    body: "Download the full line to browse offline or share with your team.",
  },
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

// Pinned scroll showcase on the home page: one photo per step as you scroll.
export const showcaseSlides = [
  { photo: "/photos/ring-sapphire-white.jpg", alt: "Silver halo ring with a blue stone", position: "50% 50%", kind: "Rings", title: "Stone-set rings.", body: "Halo and solitaire styles in 925 sterling silver.", href: "/departments/ladies", bg: "#f2f3f5", tone: "light" },
  { photo: "/photos/larimar-pendant.jpg", alt: "Larimar pendant on a silver chain", position: "50% 55%", kind: "Larimar", title: "Sea-blue, set in silver.", body: "Pendants, rings and earrings with natural larimar.", href: "/collections/larimar", bg: "#dcedf3", tone: "light" },
  { photo: "/photos/bracelet-hearts-white.jpg", alt: "Silver bracelet with hearts and pink stones", position: "50% 50%", kind: "Bracelets", title: "Delicate links.", body: "Charm, tennis and chain bracelets for every case.", href: "/departments/ladies", bg: "#f4f4f6", tone: "light" },
  { photo: "/photos/hoops-blue.jpg", alt: "Silver cable hoops on a soft blue background", position: "50% 50%", kind: "Earrings", title: "Hoops, studs and drops.", body: "The everyday pieces customers buy in pairs.", href: "/departments/ladies", bg: "#cfe6f7", tone: "light" },
  { photo: "/photos/cz-wreath-black.jpg", alt: "Cubic zirconia leaf wreath pieces on black satin", position: "50% 50%", kind: "CZ", title: "Made to catch the light.", body: "Cubic zirconia set in sterling silver.", href: "/collections/cz", bg: "#0b0b0d", tone: "dark" },
  { photo: "/photos/chain-links-grey.jpg", alt: "Heavy silver link chain on a grey background", position: "50% 15%", kind: "Chains", title: "Fine rope to heavy links.", body: "Sterling chains in a range of styles and lengths.", href: "/departments/chain", bg: "#e4e5e8", tone: "light" },
  { photo: "/photos/ring-pedestal-cream.jpg", alt: "Simple silver ring on a cream pedestal", position: "50% 60%", kind: "Everyday", title: "Simple bands that reorder.", body: "Clean, wearable styles retailers restock.", href: "/new-arrivals", bg: "#efe6dc", tone: "light" },
] as const;
