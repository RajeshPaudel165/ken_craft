// Turns the dark-background ring photo into a transparent cutout for the black hero.
// Brightness becomes opacity, so the dark surface drops out and only the silver and stones remain.
// Usage: node scripts/make-ring-cutout.mjs
import sharp from "sharp";

const SRC = "public/photos/ring-cluster-dark.jpg";
const OUT = "public/photos/ring-cutout.webp";
const WIDTH = 1800;
const BLACK = 28; // luminance at or below this is fully transparent
const WHITE = 120; // luminance at or above this is fully opaque

const { data, info } = await sharp(SRC)
  .resize({ width: WIDTH })
  .removeAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const { width, height } = info;
const rgba = Buffer.alloc(width * height * 4);
const smooth = (t) => t * t * (3 - 2 * t);

for (let i = 0, j = 0; i < data.length; i += 3, j += 4) {
  const r = data[i];
  const g = data[i + 1];
  const b = data[i + 2];
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const t = Math.min(1, Math.max(0, (lum - BLACK) / (WHITE - BLACK)));
  const alpha = smooth(t);
  // Lift the color slightly so the metal reads brighter on pure black.
  rgba[j] = Math.min(255, r * 1.12);
  rgba[j + 1] = Math.min(255, g * 1.12);
  rgba[j + 2] = Math.min(255, b * 1.12);
  rgba[j + 3] = Math.round(alpha * 255);
}

await sharp(rgba, { raw: { width, height, channels: 4 } })
  .webp({ quality: 90, alphaQuality: 95 })
  .toFile(OUT);

// Preview on black, for checking the result by eye (not used by the site).
await sharp({ create: { width, height, channels: 3, background: "#000" } })
  .composite([{ input: await sharp(OUT).toBuffer() }])
  .jpeg({ quality: 85 })
  .toFile(process.env.PREVIEW_OUT ?? "ring-cutout-preview.jpg");

console.log(`wrote ${OUT} (${width}x${height})`);
