import Image from "next/image";
import Link from "next/link";
import { productTypes, quickCategories } from "@/lib/site";

export function SearchAndCategories() {
  return (
    <section className="relative z-10 -mt-24 px-6">
      <form
        action="/search"
        role="search"
        className="mx-auto flex max-w-xl items-center gap-2 rounded-2xl bg-white p-2 shadow-xl ring-1 ring-black/5"
      >
        <label htmlFor="q" className="sr-only">
          Search by style name or SKU
        </label>
        <input
          id="q"
          name="q"
          type="search"
          placeholder="Search by style name or SKU"
          className="min-w-0 flex-1 rounded-xl bg-surface px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-accent"
        />
        <button className="rounded-xl bg-black px-5 py-3 text-sm font-medium text-white">Search</button>
      </form>

      <ul data-stagger className="mx-auto mt-20 flex max-w-4xl flex-wrap justify-center gap-x-8 gap-y-6">
        {quickCategories.map((c) => (
          <li key={c.label}>
            <Link href={c.href} className="group flex w-16 flex-col items-center gap-2 text-[11px]">
              <span
                aria-hidden="true"
                className={`${c.tint} relative block size-14 overflow-hidden rounded-full ring-1 ring-black/10 transition group-hover:scale-105`}
              >
                <Image
                  src={c.photo.src}
                  alt=""
                  fill
                  sizes="56px"
                  style={{ objectPosition: c.photo.position }}
                  className="object-cover"
                />
              </span>
              {c.label}
            </Link>
          </li>
        ))}
      </ul>

      <p data-reveal className="mx-auto mt-16 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xl font-semibold">
        {productTypes.map((t, i) => (
          <span key={t} className="flex items-center gap-5">
            <span className={i % 2 ? "serif-italic font-normal text-muted" : ""}>{t}</span>
            {i < productTypes.length - 1 && <span aria-hidden="true" className="text-accent">✦</span>}
          </span>
        ))}
      </p>
    </section>
  );
}
