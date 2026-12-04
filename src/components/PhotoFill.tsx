import Image from "next/image";
import { photoFor } from "@/lib/photos";
import type { ArtKind } from "@/lib/site";

// Fills its nearest positioned parent with the stock photo for a product.
export function PhotoFill({
  kind,
  seed,
  collection,
  alt = "",
  sizes = "(min-width: 768px) 25vw, 50vw",
  className = "",
}: {
  kind: ArtKind;
  seed: string;
  collection?: string;
  alt?: string;
  sizes?: string;
  className?: string;
}) {
  const p = photoFor(kind, seed, collection);
  return (
    <Image
      src={p.src}
      alt={alt}
      fill
      sizes={sizes}
      style={{ objectPosition: p.position }}
      className={`object-cover ${className}`}
    />
  );
}
