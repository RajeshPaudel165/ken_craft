// Loads a downloaded product sample (products.json + images/) for local preview.
// Output is gitignored: use only photos and data you have the right to publish.
//   node scripts/import-sample.mjs <sample-folder>
import fs from "node:fs";
import path from "node:path";

const src = process.argv[2];
if (!src) throw new Error("Usage: node scripts/import-sample.mjs <sample-folder>");

const imageDir = "public/local-sample";
fs.mkdirSync(imageDir, { recursive: true });
fs.mkdirSync(".local-sample", { recursive: true });

const files = fs.readdirSync(path.join(src, "images")).filter((f) => /^[\w-]+\.(jpe?g|png|webp|gif)$/i.test(f));
const raw = JSON.parse(fs.readFileSync(path.join(src, "products.json"), "utf8"));

const plain = (html) =>
  String(html ?? "")
    .replace(/<\/(p|div|li)>|<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&");
const slug = (s) => String(s).replace(/[^A-Za-z0-9.-]+/g, "-").replace(/^-+|-+$/g, "");

const used = new Set();
const unique = (value, id) => {
  let out = value || String(id);
  if (used.has(out)) out = `${out}-${id}`;
  used.add(out);
  return out;
};

const products = raw.flatMap((p) => {
  const images = files
    .filter((f) => f.includes(`_${p.id}_`))
    .sort()
    .map((f) => {
      fs.copyFileSync(path.join(src, "images", f), path.join(imageDir, f));
      return `/local-sample/${f}`;
    });
  if (images.length === 0 || p.variants.length === 0) return [];

  const name = plain(p.title).replace(/closeout!?/i, "").replace(/\s+/g, " ").trim();
  const tags = p.tags.join(" ");
  const kindText = `${p.product_type} ${name}`.toLowerCase();
  const kind =
    /\bring\b/.test(kindText) ? "ring"
    : /pendant|necklace|charm/.test(kindText) ? "pendant"
    : /earring|\bstud|\bhoop/.test(kindText) ? "earrings"
    : /bracelet|anklet|bangle/.test(kindText) ? "bracelet"
    : /chain/.test(kindText) ? "chain"
    : "pendant";
  const men = /\bmen'?s\b/i.test(name);
  const department =
    kind === "chain" ? "chain"
    : men && (kind === "ring" || kind === "bracelet") ? `men-${kind}s`
    : `ladies-${kind === "earrings" ? "earrings" : `${kind}s`}`;

  const text = `${name} ${tags}`;
  const stone = /larimar/i.test(text) ? "Larimar" : /\bopal\b/i.test(text) ? "Opal" : /\bcz\b|cubic zirconia/i.test(text) ? "CZ" : undefined;
  const collections = [
    /\bcz\b|cubic zirconia/i.test(text) && "cz",
    /larimar/i.test(text) && "larimar",
    /\bopal\b/i.test(text) && "opal",
  ].filter(Boolean);
  const finish = /rose gold plated/i.test(text) ? "Rose gold plated" : /yellow gold plated/i.test(text) ? "Yellow gold plated" : undefined;

  const style = unique(slug(String(p.variants[0].sku || p.handle).replace(/-sz[\d.]+$/i, "")), p.id);
  const lines = plain(p.body_html)
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !/sonara|closeout/i.test(l) && slug(l).toLowerCase() !== style.toLowerCase() && !/^[A-Z]{2,}-?\d{3,}[\w-]*$/i.test(l));

  const skus = new Set();
  return [{
    style,
    name,
    description: [...new Set(lines)].join(" · "),
    department,
    collections,
    art: kind,
    isNew: p.tags.includes("NEW"),
    images,
    // Only descriptive tags; the source also carries internal pricing notes.
    keywords: p.tags.filter((t) => !/price|edit|silver|closeout|restock|\d/i.test(t)).join(" "),
    variants: p.variants.map((v, i) => {
      let sku = slug(v.sku || `${style}-${i + 1}`);
      if (skus.has(sku)) sku = `${sku}-${i + 1}`;
      skus.add(sku);
      return { sku, size: v.title === "Default Title" ? undefined : v.title, stone, finish, price: Number(v.price) };
    }),
  }];
});

fs.writeFileSync(".local-sample/products.json", JSON.stringify(products));
console.log(`Imported ${products.length} of ${raw.length} products.`);
