import Image from "next/image";
import Link from "next/link";
import { collectionTiles } from "@/lib/site";

export function CollectionTiles() {
  return (
    <section className="mx-auto max-w-6xl px-6 pt-20">
      <div data-reveal className="flex items-end justify-between">
        <h2 data-split className="text-4xl font-bold tracking-tight">Explore the collections.</h2>
        <Link href="/departments" className="text-sm text-accent">
          See all departments ›
        </Link>
      </div>
      <div data-stagger className="mt-8 grid auto-rows-[220px] gap-4 md:grid-cols-4">
        {collectionTiles.map((t) => (
          <Link
            key={t.title}
            href={t.href}
            data-tilt
            className={`${t.tile} ${t.span} group relative flex flex-col justify-between overflow-hidden rounded-3xl p-7`}
          >
            <Image
              src={t.photo.src}
              alt={t.photo.alt}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              style={{ objectPosition: t.photo.position }}
              data-parallax
              className="scale-110 object-cover transition duration-500 group-hover:scale-125"
            />
            <div aria-hidden="true" className={`absolute inset-0 ${t.photo.scrim}`} />
            <div className="relative z-10 max-w-[55%]">
              <p className="text-[10px] font-semibold uppercase tracking-widest opacity-60">{t.kind}</p>
              <h3 className="mt-1 text-2xl font-bold">{t.title}</h3>
              <p className="mt-1 text-xs opacity-70">{t.blurb}</p>
            </div>
            {"cta" in t && t.cta && <span className="relative z-10 text-xs font-medium">{t.cta} ›</span>}
          </Link>
        ))}
      </div>
    </section>
  );
}
