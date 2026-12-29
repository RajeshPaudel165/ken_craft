import Image from "next/image";
import Link from "next/link";
import { company } from "@/lib/site";

export function Hero() {
  return (
    <section className="overflow-hidden bg-gradient-to-br from-[#f6fafb] to-[#dceff4] text-[#123344]">
      <div className="mx-auto grid max-w-7xl items-center px-6 pt-12 md:grid-cols-2 md:px-12 md:py-10">
        <div data-hero-in className="relative z-10 text-center md:text-left">
          <p className="text-[11px] uppercase tracking-[0.23em]">New York · Since {company.since}</p>
          <h1 className="mt-6 text-5xl font-bold tracking-tight lg:text-7xl">
            Sterling silver,<br /><span className="serif-italic">made to sell.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-sm text-base leading-7 md:mx-0">Wholesale 925 jewelry for retailers. Explore Larimar, opal, Italian silver and more.</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-5 text-sm font-medium md:justify-start">
            <Link href="/new-arrivals" className="rounded-full bg-[#123344] px-6 py-3 text-white">New arrivals ↗</Link>
            <Link data-guest href="/sign-up" className="underline underline-offset-4">Apply for wholesale</Link>
          </div>
        </div>
        <Link href="/products/LA30390" className="group relative mx-auto block aspect-square w-full max-w-lg mix-blend-multiply">
          <Image src="/items/LA30390.webp" alt="Larimar seven-row stack ring" fill priority sizes="(min-width: 768px) 46vw, 90vw" className="object-contain motion-safe:transition-transform motion-safe:duration-700 group-hover:scale-105" />
          <span className="absolute inset-x-0 bottom-[6%] text-center text-xs tracking-wider">Larimar · LA30390 ↗</span>
        </Link>
      </div>
    </section>
  );
}
