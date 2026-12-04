// Shrinks the placeholder photos in public/photos to web size (max 1800px wide, JPEG q82).
// Idempotent: files already small enough are left alone.
// Usage: node scripts/optimize-photos.mjs
// Set OPTIMIZE_OUT to write the resized copies to another folder instead of in place.
import { readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

sharp.cache(false); // release file handles so the originals can be replaced on Windows/OneDrive
const DIR = "public/photos";
const OUT_DIR = process.env.OPTIMIZE_OUT ?? DIR;
const MAX_WIDTH = 1800;

for (const name of await readdir(DIR)) {
  if (!name.endsWith(".jpg")) continue;
  const file = path.join(DIR, name);
  const before = (await stat(file)).size;
  const meta = await sharp(file).metadata();
  if ((meta.width ?? 0) <= MAX_WIDTH && before < 500_000) {
    console.log(`skip  ${name} (${Math.round(before / 1024)} KB)`);
    continue;
  }
  const out = await sharp(file)
    .rotate()
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
  await writeFile(path.join(OUT_DIR, name), out);
  console.log(`ok    ${name}: ${Math.round(before / 1024)} KB -> ${Math.round(out.length / 1024)} KB`);
}
