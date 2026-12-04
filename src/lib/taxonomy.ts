// Department and collection names. No product or price data lives here, so client
// components (menus, filters) can import it without shipping wholesale prices.
export const departments = [
  { slug: "ladies", name: "Ladies", blurb: "Rings, earrings, pendants and bracelets." },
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
  { slug: "cz", name: "CZ", blurb: "Cubic zirconia set in sterling silver.", tile: "bg-cz text-white" },
  { slug: "larimar", name: "Larimar", blurb: "Pendants, rings and earrings set with larimar stone.", tile: "bg-larimar text-[#0e3a4a]" },
  { slug: "opal", name: "Opal", blurb: "Rings and pendants set with opal.", tile: "bg-opal text-[#2f1f4a]" },
] as const;

export const childDepartments = (slug: string) => departments.filter((d) => "parent" in d && d.parent === slug);
export const topDepartments = departments.filter((d) => !("parent" in d));
export const findDepartment = (slug: string) => departments.find((d) => d.slug === slug);
export const findCollection = (slug: string) => collections.find((c) => c.slug === slug);
