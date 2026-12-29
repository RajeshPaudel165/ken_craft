import type { ProductInput } from "./product-input";

// Consolidated Item Info exports have no separate style or department column.
function collectionFor(sku: string) {
  const prefixes: Record<string, string> = {
    CHA: "anklets", BL: "bali", BO: "blue-opal", CZ: "cz", EF: "electroform",
    IT: "italian", LA: "larimar", SS: "plain-silver", WO: "white-opal",
    ICE: "chains", MCUB: "chains", OME: "chains", PCL: "chains", ROS: "italian",
  };
  return Object.entries(prefixes).find(([prefix]) => sku.startsWith(prefix))?.[1];
}

function departmentFor(collection: string, type: string, description: string) {
  if (collection === "chains") return "chain";
  if (collection === "anklets") return "ladies-anklets";
  if (/\bmen\b/i.test(description)) return /ring/i.test(type) ? "men-rings" : "men-bracelets";
  const text = type || description;
  if (/earr+ing|hoop/i.test(text)) return "ladies-earrings";
  if (/ring/i.test(text)) return "ladies-rings";
  if (/bracelet|bangle/i.test(text)) return "ladies-bracelets";
  if (/pendant/i.test(text)) return "ladies-pendants";
  if (/necklace/i.test(text)) return "ladies-necklaces";
  return "ladies";
}

export function readItems(rows: string[][]) {
  const headers = rows[0].map(s => s.trim());
  const names = headers.map(s => s.toLowerCase());
  if (new Set(names).size !== names.length || !names.includes("unit price"))
    return { products: [], errors: ["Check for duplicate columns and include Unit Price in the Item Info export."] };
  const entries = rows.slice(1).filter(row => row.some(c => c.trim())).map(row => {
    const get = (key: string) => row[names.indexOf(key)]?.trim() || "";
    const vm = (n: number) => get("vm code " + n);
    return { row, get, vm, sku: get("item #") };
  });
  const ids = new Set(entries.map(e => e.sku));
  const products = new Map<string, ProductInput>();
  const errors: string[] = [];
  const seen = new Set<string>();
  // Process parent styles before their sizes, even for a sorted export.
  for (const { row, get, vm, sku } of entries.sort((a,b) => a.sku.localeCompare(b.sku))) {
    const base = sku.replace(/-\d+(?:[.+]\d+)?$/, "");
    const style = ids.has(base) ? base : sku;
    const collection = collectionFor(sku.toUpperCase());
    if (!collection || !/^[\w][\w.+-]{0,39}$/.test(sku) || seen.has(sku.toUpperCase())) {
      errors.push(`Check item number, collection or duplicate: ${sku || "(empty)"}`);
      continue;
    }
    seen.add(sku.toUpperCase());
    const description = get("item description").replace(/\s+/g, " ");
    const product: ProductInput = products.get(style) ?? {
      style, description,
      name: description.replace(/^SS 925 /i, "").replace(/\s*-?\s*price\s*\/\s*gram.*$/i, "").trim() || style,
      department: departmentFor(collection, vm(12), description),
      collections: collection.endsWith("-opal") ? [collection, "opal"] : [collection],
      variants: [],
    };
    const weight = Number(get("avg weight"));
    const rate = Number(get("today gram price-price code0"));
    const unit = Number(get("unit price"));
    // A gram rate takes priority over the unit column (which can hold a component cost).
    const amount = rate > 0 ? rate * weight : /price\s*\/\s*gram/i.test(description) ? 0 : unit;
    if (![rate, weight, unit, amount].every(n => Number.isFinite(n) && n >= 0) || amount >= 1e6)
      errors.push(`Invalid price or weight for ${sku}.`);
    const price = Math.round(amount * 100) / 100;
    product.variants.push({
      sku, price, stock: price ? "in" : "out",
      size: vm(16) || vm(15) || vm(14) || vm(17) || (sku !== style ? sku.slice(style.length + 1) : undefined),
      finish: vm(2) || undefined, stone: [vm(6), vm(5)].filter(Boolean).join(" · ") || undefined,
      dimensions: vm(7) || undefined, weight: weight ? weight + " g" : undefined,
      itemFields: Object.fromEntries(headers.map((key, i) => [key, row[i] ?? ""])),
    });
    products.set(style, product);
  }
  if (!entries.length) errors.push("The file has no product rows.");
  return { products: [...products.values()], errors };
}
