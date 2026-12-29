"use client";

import { useState } from "react";
import type { ArtKind } from "@/lib/site";
import { PhotoFill } from "./PhotoFill";

export function ProductGallery({
  kind,
  seed,
  collection,
  alt,

  images,
}: {
  kind: ArtKind;
  seed: string;
  collection?: string;
  alt: string;
  count?: number;
  images?: string[];
}) {
  // Real photos are shown as they are, one thumbnail each.
  const shown = images?.length
    ? images.map((src, i) => ({ label: `Photo ${i + 1}`, transform: "scale(1)", src }))
    : [{ label: "Unavailable", transform: "none", src: undefined }];
  const [active, setActive] = useState(0);

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-3xl bg-surface">
        <div className="absolute inset-0 transition-transform duration-500" style={{ transform: shown[active].transform }}>
          <PhotoFill src={shown[active].src} kind={kind} seed={seed} collection={collection} alt={alt} sizes="(min-width: 1024px) 45vw, 100vw" />
        </div>
      </div>
      {shown.length > 1 && <ul className="mt-3 flex flex-wrap gap-3" aria-label="Photo angles">
        {shown.map((a, i) => (
          <li key={a.label}>
            <button
              onClick={() => setActive(i)}
              aria-label={`Show ${a.label} view`}
              aria-pressed={i === active}
              className={`relative block size-20 overflow-hidden rounded-2xl bg-surface ring-2 transition ${
                i === active ? "ring-accent" : "ring-transparent hover:ring-hairline"
              }`}
            >
              <div className="absolute inset-0" style={{ transform: a.transform }}>
                <PhotoFill src={a.src} kind={kind} seed={seed} collection={collection} sizes="80px" />
              </div>
            </button>
          </li>
        ))}
      </ul>}
    </div>
  );
}
