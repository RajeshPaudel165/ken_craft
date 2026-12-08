import { thumbFor } from "@/lib/mock";
import { PhotoFill } from "./PhotoFill";

// Small product image for cart lines, order lines and admin tables.
export function Thumb({ sku, src, className = "size-12" }: { sku: string; src?: string; className?: string }) {
  const { art, collection } = thumbFor(sku);
  // Same seed as the product card (the style number) so a product looks the same everywhere.
  const style = sku.split("-")[0];
  return (
    <span aria-hidden="true" className={`${className} relative block shrink-0 overflow-hidden rounded-xl bg-surface`}>
      <PhotoFill src={src} kind={art} seed={style} collection={collection} sizes="64px" />
    </span>
  );
}
