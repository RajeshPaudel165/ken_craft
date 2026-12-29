// Department and collection names. No product or price data lives here, so client
// components (menus, filters) can import it without shipping wholesale prices.
export const departments = [
  { slug: "ladies", name: "Women", blurb: "Rings, earrings, pendants and bracelets." },
  { slug: "ladies-necklaces", name: "Necklaces", parent: "ladies", blurb: "" },
  { slug: "ladies-anklets", name: "Anklets", parent: "ladies", blurb: "" },
  { slug: "ladies-rings", name: "Rings", parent: "ladies", blurb: "" },
  { slug: "ladies-earrings", name: "Earrings", parent: "ladies", blurb: "" },
  { slug: "ladies-pendants", name: "Pendants", parent: "ladies", blurb: "" },
  { slug: "ladies-bracelets", name: "Bracelets", parent: "ladies", blurb: "" },
  { slug: "men", name: "Men", blurb: "Signet rings, chains and bracelets." },
  { slug: "men-rings", name: "Rings", parent: "men", blurb: "" },
  { slug: "men-bracelets", name: "Bracelets", parent: "men", blurb: "" },
  { slug: "kids", name: "Kids", blurb: "Smaller pieces for younger customers." },
  { slug: "chain", name: "Chain", blurb: "Sterling chains in a range of styles and lengths." },
] as const;

export const collections = [
  { slug: "anklets", name: "Anklets", blurb: "Silver and gold-plated anklets.", tile: "bg-surface text-foreground" },
  { slug: "bali", name: "Bali", blurb: "Braided silver bracelets.", tile: "bg-surface text-foreground" },
  { slug: "blue-opal", name: "Blue Opal", blurb: "Ocean blue opal in sterling silver.", tile: "bg-surface text-foreground" },
  { slug: "chains", name: "Chains", blurb: "Paperclip, Cuban and diamond-cut styles.", tile: "bg-surface text-foreground" },
  { slug: "electroform", name: "Electroform", blurb: "Sculptural silver shapes.", tile: "bg-surface text-foreground" },
  { slug: "italian", name: "Italian", blurb: "Hoops, bangles and bracelets.", tile: "bg-surface text-foreground" },
  { slug: "plain-silver", name: "Plain Silver", blurb: "Polished sterling essentials.", tile: "bg-surface text-foreground" },
  { slug: "white-opal", name: "White Opal", blurb: "White fire opal jewelry.", tile: "bg-surface text-foreground" },
  { slug: "cz", name: "CZ", blurb: "Cubic zirconia set in sterling silver.", tile: "bg-cz text-white" },
  { slug: "larimar", name: "Larimar", blurb: "Pendants, rings and earrings set with larimar stone.", tile: "bg-larimar text-[#0e3a4a]" },
  { slug: "opal", name: "Opal", blurb: "Rings and pendants set with opal.", tile: "bg-opal text-[#2f1f4a]" },
] as const;

export const childDepartments = (slug: string) => departments.filter((d) => "parent" in d && d.parent === slug);
export const topDepartments = departments.filter((d) => !("parent" in d));
export const findDepartment = (slug: string) => departments.find((d) => d.slug === slug);
export const findCollection = (slug: string) => collections.find((c) => c.slug === slug);
