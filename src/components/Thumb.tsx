import type { ArtKind } from "@/lib/site";
import { PhotoFill } from "./PhotoFill";

// Small product image for cart lines, order lines and admin tables. The caller passes
// the drawing (lib/data/catalog.ts getThumbs) so this file never pulls in price data.
export function Thumb({ sku, art = "ring", collection, className = "size-12" }: { sku: string; art?: ArtKind; collection?: string; className?: string }) {
  // Same seed as the product card (the style number) so a product looks the same everywhere.
  const style = sku.split("-")[0];
  return (
    <span aria-hidden="true" className={`${className} relative block shrink-0 overflow-hidden rounded-xl bg-surface`}>
      <PhotoFill kind={art} seed={style} collection={collection} sizes="64px" />
    </span>
  );
}
