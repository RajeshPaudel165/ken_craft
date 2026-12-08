"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { buyerSignOutAction } from "@/app/(site)/sign-in/actions";
import { readCartCount, subscribeCart } from "@/lib/cart-events";
import { silverGroups } from "@/lib/silver";
import { collectionTiles, company, pdfCatalogs } from "@/lib/site";
import { childDepartments, collections, topDepartments } from "@/lib/taxonomy";

gsap.registerPlugin(ScrollTrigger);

type Panel = "silver" | "departments" | "collections" | "mobile" | "search";
type NavItem = { label: string; href: string; noActive?: boolean };

const publicLinks: NavItem[] = [
  { label: "New arrivals", href: "/new-arrivals" },
  ...(pdfCatalogs.length ? [{ label: "Catalogs", href: "/catalogs" }] : []),
  { label: "Trade shows", href: "/trade-shows" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
];

// Extra links for a signed-in customer, shown in the top bar and the mobile menu.
const accountLinks: NavItem[] = [
  { label: "My orders", href: "/account/orders" },
  { label: "My account", href: "/account" },
];

const collectionPhoto = (name: string) => collectionTiles.find((t) => t.title === name)?.photo;

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      width="9"
      height="9"
      viewBox="0 0 10 10"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
      className={`transition-transform ${open ? "rotate-180" : ""}`}
    >
      <path d="m1.5 3.5 3.5 3.5 3.5-3.5" />
    </svg>
  );
}

// buyer: set by pages that are only reachable signed in. Everywhere else the cookie says.
export function SiteHeader({ buyer: signedInPage = false }: { buyer?: boolean }) {
  const pathname = usePathname();
  const count = useSyncExternalStore(subscribeCart, readCartCount, () => null);
  const buyer = signedInPage || count !== null;
  const cartCount = count ?? 0;
  useEffect(() => {
    document.documentElement.toggleAttribute("data-buyer", buyer);
  }, [buyer]);
  // A panel is only "open" for the page it was opened on, so navigating closes everything.
  const [ui, setUi] = useState<{ panel: Panel | null; path: string }>({ panel: null, path: "" });
  const panel = ui.path === pathname ? ui.panel : null;
  const show = (p: Panel | null) => setUi({ panel: p, path: pathname });
  const searchInput = useRef<HTMLInputElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const panelRef = useRef<Panel | null>(null);

  useEffect(() => {
    panelRef.current = panel;
  }, [panel]);

  // The bar slides away as you scroll down and returns the moment you scroll up.
  // It stays put while a menu or the search field is open.
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      let hidden = false;
      const move = (hide: boolean) => {
        if (hidden === hide) return;
        hidden = hide;
        gsap.to(headerRef.current, { yPercent: hide ? -100 : 0, duration: 0.45, ease: "power3.out", overwrite: true });
      };
      const st = ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          if (panelRef.current) return move(false);
          if (self.scroll() <= 160 || self.direction === -1) return move(false);
          move(true);
        },
      });
      return () => {
        st.kill();
        gsap.set(headerRef.current, { clearProps: "transform" });
      };
    });
    return () => mm.revert();
  }, []);

  useEffect(() => {
    if (!panel) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setUi({ panel: null, path: pathname });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [panel, pathname]);

  useEffect(() => {
    document.body.style.overflow = panel === "mobile" ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [panel]);

  useEffect(() => {
    if (panel === "search") searchInput.current?.focus();
  }, [panel]);

  const isActive = (item: NavItem) => {
    if (item.noActive) return false;
    const base = item.href.split("?")[0];
    return pathname === base || pathname.startsWith(`${base}/`);
  };
  const inDepartments = pathname.startsWith("/departments");
  const inCollections = pathname.startsWith("/collections");
  // Signed in keeps everything a visitor sees, with the priced catalog in front.
  const links = buyer ? [{ label: "Catalog", href: "/catalog" }, ...publicLinks] : publicLinks;

  const linkCls = (active: boolean) =>
    `relative py-1 transition hover:text-white ${active ? "text-white" : "text-white/75"}`;
  const dot = (active: boolean) =>
    active ? <span aria-hidden="true" className="absolute -bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full bg-accent" /> : null;

  const trigger = (id: "silver" | "departments" | "collections", label: string, active: boolean) => (
    <li>
      <button
        type="button"
        aria-expanded={panel === id}
        aria-controls={`menu-${id}`}
        onMouseEnter={() => show(id)}
        onClick={() => show(panel === id ? null : id)}
        className={`${linkCls(active || panel === id)} flex items-center gap-1.5`}
      >
        {label}
        <Chevron open={panel === id} />
        {dot(active)}
      </button>
    </li>
  );

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 print:hidden"
      onMouseLeave={() => (panel === "silver" || panel === "departments" || panel === "collections") && show(null)}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-xs focus:text-black"
      >
        Skip to content
      </a>
      <div className="flex items-center justify-center gap-6 bg-black px-4 py-1.5 text-center text-[11px] text-white/80">
        <p className={buyer ? "xl:mr-auto xl:pl-2" : ""}>
          Wholesale only. Sterling silver jewelry since {company.since}. Toll free{" "}
          <a href={`tel:${company.tollFree.replace(/\D/g, "")}`} className="text-white">
            {company.tollFree}
          </a>
        </p>
        {buyer && (
          <nav aria-label="Your account" className="hidden items-center gap-5 pr-2 xl:flex">
            {accountLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={pathname === l.href ? "page" : undefined}
                className={`hover:text-white ${pathname === l.href ? "text-white underline underline-offset-4" : ""}`}
              >
                {l.label}
              </Link>
            ))}
            <form action={buyerSignOutAction}>
              <button className="hover:text-white">Sign out</button>
            </form>
          </nav>
        )}
      </div>

      <nav aria-label="Main" className="relative flex h-12 items-center justify-between bg-black/90 px-6 text-xs text-white backdrop-blur">
        <Link href="/" className="text-sm font-bold tracking-[0.25em]" onClick={() => show(null)}>
          KENCRAFT <span className="text-[9px] font-normal tracking-normal text-white/50">inc.</span>
        </Link>

        <ul className={`hidden items-center xl:flex ${buyer ? "gap-5 2xl:gap-7" : "gap-7"}`}>
          {trigger("silver", "Silver jewelry", pathname.startsWith("/silver"))}
          {trigger("departments", "Departments", inDepartments)}
          {trigger("collections", "Collections", inCollections)}
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} aria-current={isActive(l) ? "page" : undefined} className={linkCls(isActive(l))}>
                {l.label}
                {dot(isActive(l))}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-4">
          <button
            type="button"
            aria-label="Search"
            aria-expanded={panel === "search"}
            aria-controls="site-search"
            onClick={() => show(panel === "search" ? null : "search")}
            className="text-white/80 hover:text-white"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </button>

          {buyer ? (
            <>
              <Link href="/cart" className="flex items-center gap-2 rounded-full bg-accent px-3.5 py-1.5 font-medium">
                Cart
                {cartCount > 0 && (
                  <span className="grid min-w-4 place-items-center rounded-full bg-white px-1 text-[10px] font-bold leading-4 text-black">
                    {cartCount}
                  </span>
                )}
              </Link>
            </>
          ) : (
            <div className="hidden items-center gap-4 xl:flex">
              <Link href="/sign-in" className={linkCls(pathname === "/sign-in")}>
                Sign in
              </Link>
              <Link href="/sign-up" className="rounded-full bg-accent px-3.5 py-1.5 font-medium">
                Create account
              </Link>
            </div>
          )}

          <button
            type="button"
            aria-label={panel === "mobile" ? "Close menu" : "Open menu"}
            aria-expanded={panel === "mobile"}
            aria-controls="mobile-menu"
            onClick={() => show(panel === "mobile" ? null : "mobile")}
            className="grid size-8 place-items-center xl:hidden"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {panel === "mobile" ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 8h16M4 16h16" />}
            </svg>
          </button>
        </div>
      </nav>

      {/* Desktop mega menus */}
      {panel === "silver" && (
        <div id="menu-silver" className="absolute inset-x-0 top-full hidden max-h-[calc(100svh-4.75rem)] overflow-y-auto border-t border-white/10 bg-black/95 text-white backdrop-blur xl:block">
          <div className="mx-auto grid max-w-7xl grid-cols-6 gap-6 px-6 py-8">
            {silverGroups.map((g) => (
              <div key={g.slug}>
                <Link href={`/silver/${g.slug}`} onClick={() => show(null)} className="text-sm font-semibold hover:text-accent">
                  {g.name}
                </Link>
                <ul className="mt-3 space-y-2 text-xs text-white/65">
                  {g.items.map((i) => (
                    <li key={i.slug}>
                      <Link href={`/silver/${i.slug}`} onClick={() => show(null)} className="hover:text-white">
                        {i.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {panel === "departments" && (
        <div id="menu-departments" className="absolute inset-x-0 top-full hidden border-t border-white/10 bg-black/95 text-white backdrop-blur xl:block">
          <div className="mx-auto grid max-w-6xl grid-cols-4 gap-8 px-6 py-8">
            {topDepartments.map((d) => (
              <div key={d.slug}>
                <Link href={`/departments/${d.slug}`} className="text-sm font-semibold hover:text-accent">
                  {d.name}
                </Link>
                <ul className="mt-3 space-y-2 text-xs text-white/65">
                  {childDepartments(d.slug).map((c) => (
                    <li key={c.slug}>
                      <Link href={`/departments/${c.slug}`} className="hover:text-white">
                        {c.name}
                      </Link>
                    </li>
                  ))}
                  {childDepartments(d.slug).length === 0 && (
                    <li>
                      <Link href={`/departments/${d.slug}`} className="hover:text-white">
                        Shop {d.name.toLowerCase()}
                      </Link>
                    </li>
                  )}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-white/10">
            <div className="mx-auto flex max-w-6xl gap-6 px-6 py-3 text-xs">
              <Link href="/departments" className="text-[#2997ff]">All departments ›</Link>
              <Link href="/new-arrivals" className="text-white/65 hover:text-white">New arrivals</Link>
            </div>
          </div>
        </div>
      )}

      {panel === "collections" && (
        <div id="menu-collections" className="absolute inset-x-0 top-full hidden border-t border-white/10 bg-black/95 text-white backdrop-blur xl:block">
          <div className="mx-auto grid max-w-6xl grid-cols-3 gap-4 px-6 py-8">
            {collections.map((c) => {
              const photo = collectionPhoto(c.name);
              return (
                <Link key={c.slug} href={`/collections/${c.slug}`} className="group flex items-center gap-4 rounded-2xl p-2 hover:bg-white/10">
                  <span className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-white/10">
                    {photo && (
                      <Image
                        src={photo.src}
                        alt=""
                        fill
                        sizes="80px"
                        style={{ objectPosition: photo.position }}
                        className="object-cover transition duration-500 group-hover:scale-110"
                      />
                    )}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold">{c.name}</span>
                    <span className="mt-1 block text-xs text-white/60">{c.blurb}</span>
                  </span>
                </Link>
              );
            })}
          </div>
          <div className="border-t border-white/10">
            <div className="mx-auto max-w-6xl px-6 py-3 text-xs">
              <Link href="/collections" className="text-[#2997ff]">All collections ›</Link>
            </div>
          </div>
        </div>
      )}

      {/* Search */}
      {panel === "search" && (
        <div id="site-search" className="absolute inset-x-0 top-full border-t border-white/10 bg-black/95 px-6 py-4 backdrop-blur">
          <form action="/search" role="search" className="mx-auto flex max-w-xl items-center gap-2 rounded-2xl bg-white p-2">
            <label htmlFor="header-q" className="sr-only">
              Search by style name or SKU
            </label>
            <input
              ref={searchInput}
              id="header-q"
              name="q"
              type="search"
              placeholder="Search by style name or SKU"
              className="min-w-0 flex-1 rounded-xl bg-surface px-4 py-2.5 text-sm text-black outline-none focus:ring-2 focus:ring-accent"
            />
            <button className="rounded-xl bg-black px-5 py-2.5 text-sm font-medium text-white">Search</button>
          </form>
        </div>
      )}

      {/* Mobile menu */}
      {panel === "mobile" && (
        <div id="mobile-menu" className="absolute inset-x-0 top-full h-[calc(100svh-4.75rem)] overflow-y-auto bg-black px-6 pb-12 pt-4 text-white xl:hidden">
          <form action="/search" role="search" className="flex items-center gap-2 rounded-2xl bg-white/10 p-1.5">
            <label htmlFor="mobile-q" className="sr-only">
              Search by style name or SKU
            </label>
            <input
              id="mobile-q"
              name="q"
              type="search"
              placeholder="Search by name or SKU"
              className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-white outline-none placeholder:text-white/50"
            />
            <button className="rounded-xl bg-white px-4 py-2 text-sm font-medium text-black">Search</button>
          </form>

          <ul className="mt-4 divide-y divide-white/10 text-lg font-medium">
            <>
                <li>
                  <details className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between py-4">
                      Silver jewelry
                      <span aria-hidden="true" className="text-white/50 transition group-open:rotate-45">+</span>
                    </summary>
                    <ul className="space-y-3 pb-4 pl-3 text-base font-normal text-white/75">
                      {silverGroups.map((g) => (
                        <li key={g.slug}>
                          <Link href={`/silver/${g.slug}`} className="text-white">{g.name}</Link>
                          <ul className="mt-2 space-y-2 pl-4 text-sm">
                            {g.items.map((i) => (
                              <li key={i.slug}><Link href={`/silver/${i.slug}`}>{i.name}</Link></li>
                            ))}
                          </ul>
                        </li>
                      ))}
                    </ul>
                  </details>
                </li>
                <li>
                  <details className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between py-4">
                      Departments
                      <span aria-hidden="true" className="text-white/50 transition group-open:rotate-45">+</span>
                    </summary>
                    <ul className="space-y-3 pb-4 pl-3 text-base font-normal text-white/75">
                      {topDepartments.map((d) => (
                        <li key={d.slug}>
                          <Link href={`/departments/${d.slug}`} className="text-white">{d.name}</Link>
                          <ul className="mt-2 space-y-2 pl-4 text-sm">
                            {childDepartments(d.slug).map((c) => (
                              <li key={c.slug}><Link href={`/departments/${c.slug}`}>{c.name}</Link></li>
                            ))}
                          </ul>
                        </li>
                      ))}
                    </ul>
                  </details>
                </li>
                <li>
                  <details className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between py-4">
                      Collections
                      <span aria-hidden="true" className="text-white/50 transition group-open:rotate-45">+</span>
                    </summary>
                    <ul className="space-y-3 pb-4 pl-3 text-base font-normal text-white/75">
                      {collections.map((c) => (
                        <li key={c.slug}><Link href={`/collections/${c.slug}`} className="text-white">{c.name}</Link></li>
                      ))}
                    </ul>
                  </details>
                </li>
            </>
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} aria-current={isActive(l) ? "page" : undefined} className={`block py-4 ${isActive(l) ? "text-accent" : ""}`}>
                  {l.label}
                </Link>
              </li>
            ))}
            {buyer &&
              accountLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="block py-4">{l.label}</Link>
                </li>
              ))}
            {buyer && (
              <li>
                <Link href="/cart" className="flex items-center justify-between py-4">
                  Cart
                  {cartCount > 0 && <span className="rounded-full bg-accent px-2 text-sm">{cartCount}</span>}
                </Link>
              </li>
            )}
          </ul>

          <div className="mt-8 flex flex-wrap gap-3">
            {buyer ? (
              <form action={buyerSignOutAction}>
                <button className="rounded-full border border-white/25 px-5 py-2.5 text-sm">Sign out</button>
              </form>
            ) : (
              <>
                <Link href="/sign-up" className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium">Create account</Link>
                <Link href="/sign-in" className="rounded-full border border-white/25 px-5 py-2.5 text-sm">Sign in</Link>
              </>
            )}
          </div>
          <p className="mt-8 text-xs text-white/50">
            {company.hours}
            <br />
            <a href={`tel:${company.tollFree.replace(/\D/g, "")}`} className="text-white/80">{company.tollFree}</a>
          </p>
        </div>
      )}
    </header>
  );
}
