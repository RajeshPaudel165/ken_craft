import Link from "next/link";
import { company } from "@/lib/site";
import { HeroRing } from "./HeroRing";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-black pb-32 pt-12 text-center text-white sm:pb-40 sm:pt-14">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/3 mx-auto h-[420px] max-w-3xl rounded-full bg-white/10 blur-3xl"
      />
      <div data-hero-in className="relative mx-auto max-w-3xl px-6">
        <p className="text-[10px] uppercase tracking-[0.18em] text-white/60 sm:text-[11px] sm:tracking-[0.3em]">
          Wholesale sterling silver · since {company.since}
        </p>
        <h1 className="mt-5 text-5xl font-bold tracking-tight sm:text-7xl">
          Sterling silver,
          <br />
          <span className="serif-italic">made to sell.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-md text-sm text-white/70">
          925 jewelry for retailers, from a New York wholesaler. CZ, larimar, opal, chains and more.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-3 [&>a]:whitespace-nowrap">
          <Link data-guest data-magnetic href="/sign-up" className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium">
            Apply for wholesale
          </Link>
          <Link data-magnetic href="/new-arrivals" className="text-sm text-[#2997ff]">
            Browse new arrivals ›
          </Link>
        </div>
      </div>
      <HeroRing />
    </section>
  );
}
