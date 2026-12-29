import Image from "next/image";

import type { ArtKind } from "@/lib/site";

// Fills its nearest positioned parent with the matching product photo.
export function PhotoFill({
  alt = "",
  sizes = "(min-width: 768px) 25vw, 50vw",
  className = "",
  src,
}: {
  kind: ArtKind;
  seed: string;
  collection?: string;
  alt?: string;
  sizes?: string;
  className?: string;
  src?: string; // the product's own photo, when it has one
}) {
  if (!src) return <span className="absolute inset-0 grid place-items-center bg-surface text-xs text-muted">Photo coming soon</span>;
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      className={`object-contain bg-white ${className}`}
    />
  );
}
