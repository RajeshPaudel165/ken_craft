import Image from "next/image";
import logo from "../../logo.png";
import Link from "next/link";
import { ORDER_MINIMUM, tradeShows } from "@/lib/mock";
import { company, reasons, steps } from "@/lib/site";

export function QualityBlock() {
  return (
    <section className="mx-auto max-w-6xl px-6 pt-24">
      <div className="grid items-center gap-10 md:grid-cols-2">
        <div data-reveal className="flex aspect-[4/3] items-center justify-center rounded-3xl bg-black">
          <div data-spin className="flex size-48 items-center justify-center rounded-full bg-gradient-to-br from-white via-[#b9bcc2] to-[#e9eaed]">
            <span className="serif-italic text-3xl text-black/70">925</span>
          </div>
        </div>
        <div data-reveal>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-accent">925 sterling silver</p>
          <h2 data-split className="mt-2 text-4xl font-bold tracking-tight">The metal your customers ask for.</h2>
          <p className="mt-4 text-sm text-muted">
            Sterling silver is 92.5% pure silver, which is where the 925 stamp comes from.
          </p>
          <Link href="/faq" className="mt-4 inline-block text-sm text-accent">
            Read our FAQ ›
          </Link>
        </div>
      </div>
    </section>
  );
}

export function WhyKencraft() {
  return (
    <section className="mt-24 bg-surface py-20">
      <div className="mx-auto max-w-6xl px-6">
        <h2 data-reveal className="text-4xl font-bold tracking-tight">
          Why retailers buy <span className="serif-italic font-normal">from Kencraft.</span>
        </h2>
        <ul data-stagger className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {reasons.map((r) => (
            <li key={r.title} data-tilt className="rounded-3xl bg-white p-6">
              <span aria-hidden="true" className="block size-5 rounded bg-accent/15" />
              <h3 className="mt-4 font-semibold">{r.title}</h3>
              <p className="mt-1 text-xs text-muted">{r.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function HowItWorks() {
  return (
    <section className="mx-auto max-w-5xl px-6 py-24 text-center">
      <h2 data-split className="text-4xl font-bold tracking-tight">How wholesale works.</h2>
      <p data-reveal className="mt-3 text-sm text-muted">
        Order minimum ${ORDER_MINIMUM}. Prices open as soon as your account is approved.
      </p>
      <ol data-stagger className="mt-10 grid gap-4 text-left md:grid-cols-3">
        {steps.map((s, i) => (
          <li key={s.title} data-tilt className="rounded-3xl bg-surface p-7">
            <span className="serif-italic text-4xl text-accent">{i + 1}</span>
            <h3 className="mt-3 font-semibold">{s.title}</h3>
            <p className="mt-1 text-xs text-muted">{s.body}</p>
          </li>
        ))}
      </ol>
      <Link data-guest data-magnetic href="/sign-up" className="mt-10 inline-block rounded-full bg-accent px-6 py-2.5 text-sm font-medium text-white">
        Start your application
      </Link>
    </section>
  );
}

// Only shown when a show is listed in lib/mock.ts.
export function TradeShow() {
  const show = tradeShows[0];
  if (!show) return null;
  return (
    <section className="mx-auto max-w-6xl px-6 pb-24">
      <div data-reveal className="flex items-center justify-between gap-6 overflow-hidden rounded-[2rem] bg-black p-10 text-white md:p-14">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-white/60">Next trade show</p>
          <h2 className="mt-3 text-4xl font-bold">{show.name}</h2>
          <p className="mt-2 text-sm text-white/70">{show.dates} · {show.venue} · Booth {show.booth}</p>
          <Link href="/trade-shows" className="mt-6 inline-block rounded-full bg-white px-4 py-2 text-xs font-medium text-black">
            Full show schedule
          </Link>
        </div>
        <div aria-hidden="true" className="hidden shrink-0 items-end gap-2 md:flex">
          <span data-float className="relative block h-44 w-56">
            <Image src="/photos/ring-cutout.webp" alt="" fill sizes="224px" className="object-contain" />
          </span>
          <span data-float className="relative block size-44 overflow-hidden rounded-3xl">
            <Image src="/photos/cz-wreath-black.jpg" alt="" fill sizes="176px" className="object-cover" />
          </span>
        </div>
      </div>
    </section>
  );
}

export function SiteFooter() {
  const col = "space-y-2 text-xs text-muted";
  const head = "mb-3 text-xs font-semibold";
  return (
    <footer className="overflow-hidden border-t border-hairline bg-surface px-6 pt-14 print:hidden">
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-4">
        <div>
          <Link href="/"><Image src={logo} alt="KenCraft home" unoptimized className="h-auto w-36 brightness-0" /></Link>
        </div>
        <div>
          <h3 className={head}>Shop</h3>
          <ul className={col}>
            <li><Link href="/departments">Departments</Link></li>
            <li><Link href="/collections">Collections</Link></li>
            <li><Link href="/new-arrivals">New arrivals</Link></li>
            <li><Link href="/catalogs">Catalogs</Link></li>
            <li><Link href="/departments/ladies">Women</Link></li>
            <li><Link href="/departments/men">Men</Link></li>
            <li><Link href="/departments/kids">Kids</Link></li>
            <li><Link href="/departments/chain">Chains</Link></li>
          </ul>
        </div>
        <div>
          <h3 className={head}>Wholesale account</h3>
          <ul className={col}>
            <li data-guest><Link href="/sign-up">Create account</Link></li>
            <li data-guest><Link href="/sign-in">Sign in</Link></li>
            <li><Link href="/account">Your account</Link></li>
            <li><Link href="/account/orders">Order history</Link></li>
            <li data-guest><Link href="/forgot-password">Reset password</Link></li>
            <li><Link href="/trade-shows">Trade shows</Link></li>
            <li><Link href="/faq">FAQ</Link></li>
            <li><Link href="/contact">Contact</Link></li>
          </ul>
        </div>
        <div>
          <h3 className={head}>Visit or call</h3>
          <address className={`${col} not-italic`}>
            <p>{company.address[0]}<br />{company.address[1]}</p>
            <p>{company.hours}</p>
            <p>Toll free {company.tollFree}<br />{company.phone}</p>
            <p><a href={`mailto:${company.email}`}>{company.email}</a></p>
          </address>
        </div>
      </div>
      <p className="mx-auto mt-10 flex max-w-6xl justify-between text-[11px] text-muted">
        <span>© {company.legalName}, a New York jewelry wholesaler since {company.since}.</span>
        <span>Wholesale only. Prices shown to approved accounts.</span>
      </p>
      <p
        aria-hidden="true"
        className="mt-10 select-none text-center text-[17vw] font-black leading-[0.82] tracking-tighter text-black/[0.07]"
      >
        KENCRAFT
      </p>
    </footer>
  );
}
