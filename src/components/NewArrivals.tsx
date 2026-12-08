import Image from "next/image";
import Link from "next/link";
import { newArrivals } from "@/lib/site";

export function NewArrivals() {
  return (
    <section className="mx-auto max-w-6xl px-6 pt-24">
      <div data-reveal className="flex items-end justify-between">
        <h2 className="text-4xl font-bold tracking-tight">
          Just <span className="serif-italic">added.</span>
        </h2>
        <Link href="/new-arrivals" className="text-sm text-accent">
          All new arrivals ›
        </Link>
      </div>
      <ul data-stagger className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        {newArrivals.map((p, i) => (
          <li key={i} data-tilt className="rounded-3xl border border-hairline p-3 transition duration-300 hover:-translate-y-1 hover:shadow-lg">
            <div data-clip className={`${p.tint} relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl`}>
              <span className="absolute left-3 top-3 z-10 rounded-full bg-[#c4401d] px-2 py-0.5 text-[9px] font-bold text-white">
                NEW
              </span>
              <Image
                src={p.photo.src}
                alt={p.photo.alt}
                fill
                sizes="(min-width: 768px) 25vw, 50vw"
                style={{ objectPosition: p.photo.position }}
                className="object-cover"
              />
            </div>
            <div className="p-2 pt-3">
              <p className="text-[10px] uppercase tracking-wide text-muted">{p.type}</p>
              <p className="text-sm font-semibold">[STYLE NAME]</p>
              <p className="text-[11px] text-muted">SKU [SKU]</p>
              <p className="mt-2 flex items-center gap-1.5 text-[11px] text-muted">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <rect x="4" y="11" width="16" height="10" rx="2" />
                  <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                </svg>
                Wholesale price after approval
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
