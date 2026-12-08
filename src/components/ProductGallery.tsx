"use client";

import { useState } from "react";
import type { ArtKind } from "@/lib/site";
import { PhotoFill } from "./PhotoFill";

// Placeholder angles are the same photo re-framed. Real photos replace these
// with one image per angle (KC1234_1.jpg, KC1234_2.jpg, ...), zoomable.
const angles = [
  { label: "Front", transform: "scale(1)" },
  { label: "Side", transform: "scale(1.25) translate(-4%, 2%)" },
  { label: "Detail", transform: "scale(1.9) translate(6%, 8%)" },
  { label: "On model", transform: "scale(1.45) translate(-8%, -4%)" },
] as const;

export function ProductGallery({
  kind,
  seed,
  collection,
  alt,
  count = 3,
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
    : angles.slice(0, count).map((a) => ({ ...a, src: undefined }));
  const [active, setActive] = useState(0);

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-3xl bg-surface">
        <div className="absolute inset-0 transition-transform duration-500" style={{ transform: shown[active].transform }}>
          <PhotoFill src={shown[active].src} kind={kind} seed={seed} collection={collection} alt={alt} sizes="(min-width: 1024px) 45vw, 100vw" />
        </div>
      </div>
      <ul className="mt-3 flex flex-wrap gap-3" aria-label="Photo angles">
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
      </ul>
    </div>
  );
}
