"use client";

import Image from "next/image";
import logo from "../../logo.png";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { buyerSignOutAction } from "@/app/(site)/sign-in/actions";
import { readCartCount, subscribeCart } from "@/lib/cart-events";
import { ORDER_MINIMUM } from "@/lib/mock";
import { company, quickCategories } from "@/lib/site";
import { childDepartments, collections, topDepartments } from "@/lib/taxonomy";

gsap.registerPlugin(ScrollTrigger);

type Shop = (typeof topDepartments)[number]["slug"];
type Panel = Shop | "collections" | "mobile" | "search";
type NavItem = { label: string; href: string; noActive?: boolean };

// The plain links at the end of the menu bar.
const infoLinks: NavItem[] = [
  { label: "Catalog", href: "/catalogs" },
  { label: "Trade Shows", href: "/trade-shows" },
];
const departments = topDepartments.filter(d => d.slug === "men" || d.slug === "ladies").reverse();

// Extra links for a signed-in customer, shown in the top bar and the mobile menu.
const accountLinks: NavItem[] = [
  { label: "Shop", href: "/catalog" },
  { label: "My orders", href: "/account/orders" },
  { label: "My account", href: "/account" },
];

const isShop = (panel: Panel | null) => topDepartments.some((d) => d.slug === panel);

const tel = (n: string) => `tel:${n.replace(/\D/g, "")}`;

const iconPaths = {
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.9-3.9" /></>,
  heart: <path d="M12 20s-8-4.8-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6.200-8 11-8 11Z" />,
  cart: <><path d="M3 4h2.5l2.2 11h10.6l2.2-8H6.2" /><circle cx="9.5" cy="19.5" r="1.5" /><circle cx="16.500" cy="19.5" r="1.5" /></>,
  phone: <path d="M6.600 3H4.500A1.500 1.500 0 0 0 3 4.600 17 17 0 0 0 19.400 21a1.500 1.500 0 0 0 1.600-1.500v-2.100a1.500 1.500 0 0 0-1.200-1.500l-2.900-.6a1.500 1.500 0 0 0-1.500.6l-.9 1.200a13 13 0 0 1-6.100-6.100l1.200-.9a1.500 1.500 0 0 0 .6-1.500l-.6-2.900A1.500 1.500 0 0 0 8.100 3Z" />,
};

function Icon({ name, className = "size-6" }: { name: keyof typeof iconPaths; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      {iconPaths[name]}
    </svg>
  );
}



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
export function SiteHeader({ buyer: signedInPage = false, groups, departmentsInUse }: {
  buyer?: boolean;
  groups: { slug: string; name: string; items: { slug: string; name: string }[] }[];
  departmentsInUse: string[];
}) {
  const subcategories = (slug: string) => childDepartments(slug).filter(c => departmentsInUse.includes(c.slug));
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
  const inCollections = pathname.startsWith("/collections");
  // A signed-in customer goes straight to the priced catalog for that category.
  const shopHref = (slug: string) => (buyer ? `/catalog?dept=${slug}` : `/departments/${slug}`);
  const inShop = (slug: string) => pathname === `/departments/${slug}` || pathname.startsWith(`/departments/${slug}-`);

  const barCls = (active: boolean) =>
    `flex h-full items-center gap-1.5 border-b-2 uppercase tracking-wide transition-colors hover:text-white ${active ? "border-accent text-white" : "border-transparent text-white/80 hover:border-white/40"}`;

  const trigger = (id: "collections", label: string, active: boolean) => (
    <li className="hidden xl:flex">
      <button
        type="button"
        aria-expanded={panel === id}
        aria-controls={`menu-${id}`}
        onPointerEnter={event => { if (event.pointerType === "mouse") show(id); }}
        onClick={event => show(panel === id && (event.detail === 0 || !window.matchMedia("(hover: hover)").matches) ? null : id)}
        className={barCls(active || panel === id)}
      >
        {label}
        <Chevron open={panel === id} />
      </button>
    </li>
  );
  const barLink = (l: NavItem) => (
    <li key={l.href} className="hidden xl:flex">
      <Link href={l.href} aria-current={isActive(l) ? "page" : undefined} onMouseEnter={() => show(null)} className={barCls(isActive(l))}>
        {l.label}
      </Link>
    </li>
  );
  const stripCls = "hover:underline underline-offset-4";
  const iconCls = "relative text-foreground transition hover:text-accent";

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 print:hidden"
      onMouseLeave={() => (isShop(panel) || panel === "collections") && show(null)}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-xs focus:text-black"
      >
        Skip to content
      </a>
      <div className="relative flex min-h-8 items-center justify-center bg-black px-4 py-1.5 text-center text-xs text-white/85">
        <p>Wholesale B2B only. An approved business account is required to purchase.</p>
        <nav aria-label="Help and account" className="absolute right-6 hidden items-center gap-5 xl:flex">
          {buyer ? (
            <>
              {accountLinks.map((l) => (
                <Link key={l.href} href={l.href} className={stripCls}>{l.label}</Link>
              ))}
              <form action={buyerSignOutAction}>
                <button className={stripCls}>Sign out</button>
              </form>
            </>
          ) : (
            <>
              <Link href="/sign-in" className={stripCls}>Sign in</Link>
              <Link href="/sign-up" className={stripCls}>Create account</Link>
            </>
          )}
        </nav>
      </div>

      <div className="grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-3 bg-white px-4 text-foreground xl:h-24 xl:px-10">
        <div>
          <button
            type="button"
            aria-label={panel === "mobile" ? "Close menu" : "Open menu"}
            aria-expanded={panel === "mobile"}
            aria-controls="mobile-menu"
            onClick={() => show(panel === "mobile" ? null : "mobile")}
            className="grid size-8 place-items-center xl:hidden"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
              {panel === "mobile" ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
          <ul className="hidden gap-8 xl:flex">
            {[
              { label: "Toll free", number: company.tollFree },
              { label: "New York", number: company.phone },
            ].map((p) => (
              <li key={p.label}>
                <a href={tel(p.number)} className="flex items-center gap-2.5 hover:text-accent">
                  <Icon name="phone" className="size-7" />
                  <span className="text-[13px] leading-5">
                    <span className="block uppercase">{p.label}</span>
                    <span className="block whitespace-nowrap text-sm">{p.number}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <Link href="/" aria-label="KenCraft home" onClick={() => show(null)}>
          <Image src={logo} alt="KenCraft" unoptimized loading="eager" className="h-14 w-auto brightness-0 xl:h-[86px]" />
        </Link>

        <div className="justify-self-end text-right">
          <p className="hidden text-xs uppercase xl:block">Wholesale to businesses only</p>
          <p className="hidden text-[13px] uppercase xl:block">${ORDER_MINIMUM} minimum order</p>
          <div className="flex items-center justify-end gap-4 xl:mt-2 xl:gap-6">
            <Link href={buyer ? "/account" : "/sign-in"} aria-label={buyer ? "My account" : "Sign in"} className={`${iconCls} hidden sm:block`}>
              <Icon name="user" />
            </Link>
            <button
              type="button"
              aria-label="Search"
              aria-expanded={panel === "search"}
              aria-controls="site-search"
              onClick={() => show(panel === "search" ? null : "search")}
              className={iconCls}
            >
              <Icon name="search" />
            </button>
            <Link href={buyer ? "/account/saved" : "/sign-in"} aria-label="Saved items" className={`${iconCls} hidden sm:block`}>
              <Icon name="heart" />
            </Link>
            <Link href={buyer ? "/cart" : "/sign-in"} aria-label={`Cart, ${cartCount} items`} className={iconCls}>
              <Icon name="cart" />
              <span aria-hidden="true" className="absolute -right-2 -top-1.5 grid min-w-4 place-items-center rounded-full bg-accent px-1 text-[10px] font-semibold leading-4 text-white">
                {cartCount}
              </span>
            </Link>
          </div>
        </div>
      </div>

      <nav aria-label="Main" className="bg-[#1d1d1f] text-[13px] text-white">
        <ul className="hidden xl:flex h-11 items-stretch justify-center gap-5 sm:gap-9 xl:h-12 xl:gap-6 2xl:gap-10">
          {trigger("collections", "Collections", inCollections)}
          {barLink({ label: "New Arrivals", href: "/new-arrivals" })}
          {departments.map((d) => (
            <li key={d.slug} className="flex">
              {/* Click goes to the category; pointing or tabbing to it opens its menu. */}
              <Link
                href={shopHref(d.slug)}
                aria-current={inShop(d.slug) ? "page" : undefined}
                onMouseEnter={() => show(d.slug)}
                onFocus={() => show(d.slug)}
                onClick={() => show(null)}
                className={barCls(inShop(d.slug) || panel === d.slug)}
              >
                {d.name}
              </Link>
            </li>
          ))}
          {infoLinks.map(barLink)}
        </ul>
      </nav>

      {/* Desktop mega menus */}
      {panel === "collections" && (
        <div id="menu-collections" className="absolute inset-x-0 top-full hidden max-h-[calc(100svh-11rem)] overflow-y-auto menu-in bg-white text-foreground shadow-2xl xl:block">
          <div className="mx-auto grid max-w-7xl grid-cols-6 gap-6 px-6 py-8">
            <div>
              <Link href="/collections" onClick={() => show(null)} className="text-sm font-semibold">All collections</Link>
              <ul className="mt-3 space-y-2 text-xs text-black/65">
                {collections.map(c => <li key={c.slug}><Link href={`/collections/${c.slug}`} onClick={() => show(null)} className="hover:text-black">{c.name}</Link></li>)}
              </ul>
            </div>
            {groups.map((g) => (
              <div key={g.slug}>
                <Link href={`/silver/${g.slug}`} onClick={() => show(null)} className="text-sm font-semibold hover:text-accent">
                  {g.name}
                </Link>
                <ul className="mt-3 space-y-2 text-xs text-black/60">
                  {g.items.map((i) => (
                    <li key={i.slug}>
                      <Link href={`/silver/${i.slug}`} onClick={() => show(null)} className="hover:text-black">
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

      {departments.map((d) => {
        if (panel !== d.slug) return null;
        const subs = subcategories(d.slug);
        const cards = [
          { title: `All ${d.name.toLowerCase()}`, href: shopHref(d.slug), photo: quickCategories.find((c) => c.href === `/departments/${d.slug}`)?.photo },
          { title: "New arrivals", href: "/new-arrivals", photo: quickCategories.find((c) => c.href === "/new-arrivals")?.photo },
        ];
        const heading = "text-[11px] font-semibold uppercase tracking-[0.18em] text-black/40";
        const item = "inline-block text-[15px] text-black/75 transition hover:translate-x-1 hover:text-black";
        return (
          <div key={d.slug} className="menu-in absolute inset-x-0 top-full hidden bg-white text-foreground shadow-2xl xl:block">
            <div className="mx-auto flex max-w-6xl justify-between gap-10 px-6 py-10">
              <div className="flex gap-20">
                {subs.length > 0 && (
                  <div className="min-w-32">
                    <p className={heading}>Shop by type</p>
                    <ul className="mt-4 space-y-3">
                      {subs.map((c) => (
                        <li key={c.slug}><Link href={shopHref(c.slug)} onClick={() => show(null)} className={item}>{c.name}</Link></li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="min-w-32">
                  <p className={heading}>Collections</p>
                  <ul className="mt-4 space-y-3">
                    {collections.map((c) => (
                      <li key={c.slug}><Link href={`/collections/${c.slug}`} onClick={() => show(null)} className={item}>{c.name}</Link></li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="flex gap-5">
                {cards.map(({ title, href, photo }) => (
                  <Link key={title} href={href} onClick={() => show(null)} className="group block w-60">
                    <span className="relative block h-64 overflow-hidden rounded-2xl bg-surface">
                      {photo && (
                        <Image src={photo.src} alt="" fill sizes="240px" style={{ objectPosition: photo.position }} className="object-cover transition duration-700 group-hover:scale-105" />
                      )}
                    </span>
                    <span className="mt-3 block text-sm font-semibold">{title}</span>
                    <span className="block text-xs text-black/50 group-hover:text-black">Shop now ›</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        );
      })}

      {/* Search */}
      {panel === "search" && (
        <div id="site-search" className="absolute inset-x-0 top-full bg-white px-6 py-4 shadow-2xl">
          <form action="/search" role="search" className="mx-auto flex max-w-xl items-center gap-2 rounded-2xl border border-black/10 bg-white p-2">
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
        <div id="mobile-menu" className="absolute inset-x-0 top-full max-h-[calc(100svh-7rem)] overflow-y-auto bg-white px-6 pb-12 pt-4 text-foreground xl:hidden">
          <form action="/search" role="search" className="flex items-center gap-2 rounded-2xl bg-surface p-1.5">
            <label htmlFor="mobile-q" className="sr-only">
              Search by style name or SKU
            </label>
            <input
              id="mobile-q"
              name="q"
              type="search"
              placeholder="Search by name or SKU"
              className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-black outline-none placeholder:text-black/40"
            />
            <button className="rounded-xl bg-black px-4 py-2 text-sm font-medium text-white">Search</button>
          </form>

          <ul className="mt-4 divide-y divide-black/10 text-lg font-medium">
            <li>
              <details className="group">
                <summary className="flex cursor-pointer justify-between py-4">Collections <span className="group-open:rotate-45">+</span></summary>
                <ul className="space-y-3 pb-4 pl-3 text-base font-normal">
                  <li><Link href="/collections" onClick={() => show(null)}>All collections</Link></li>
                  {collections.map(c => <li key={c.slug}><Link onClick={() => show(null)} href={`/collections/${c.slug}`}>{c.name}</Link></li>)}
                  {groups.map(g => <li key={g.slug}><Link onClick={() => show(null)} href={`/silver/${g.slug}`}>{g.name}</Link></li>)}
                </ul>
              </details>
            </li>
            <li><Link href="/new-arrivals" onClick={() => show(null)} className="block py-4">New Arrivals</Link></li>
            {departments.map((d) => (
              <li key={d.slug}>
                {subcategories(d.slug).length === 0 ? (
                  <Link href={shopHref(d.slug)} onClick={() => show(null)} className="block py-4">{d.name}</Link>
                ) : (
                  <details className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between py-4">
                      {d.name}
                      <span aria-hidden="true" className="text-black/45 transition group-open:rotate-45">+</span>
                    </summary>
                    <ul className="space-y-3 pb-4 pl-3 text-base font-normal text-black/65">
                      <li><Link href={shopHref(d.slug)} onClick={() => show(null)}>View all</Link></li>
                      {subcategories(d.slug).map((c) => (
                        <li key={c.slug}><Link href={shopHref(c.slug)} onClick={() => show(null)}>{c.name}</Link></li>
                      ))}
                    </ul>
                  </details>
                )}
              </li>
            ))}
            {infoLinks.map((l) => (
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
                  {cartCount > 0 && <span className="rounded-full bg-black px-2 text-sm text-white">{cartCount}</span>}
                </Link>
              </li>
            )}
          </ul>

          <div className="mt-8 flex flex-wrap gap-3">
            {buyer ? (
              <form action={buyerSignOutAction}>
                <button className="rounded-full border border-black/20 px-5 py-2.5 text-sm">Sign out</button>
              </form>
            ) : (
              <>
                <Link href="/sign-up" className="rounded-full bg-black px-5 py-2.5 text-sm font-medium text-white">Create account</Link>
                <Link href="/sign-in" className="rounded-full border border-black/20 px-5 py-2.5 text-sm">Sign in</Link>
              </>
            )}
          </div>
          <p className="mt-8 text-xs text-black/45">
            {company.hours}
            <br />
            <a href={`tel:${company.tollFree.replace(/\D/g, "")}`} className="text-black/75">{company.tollFree}</a>
          </p>
        </div>
      )}
    </header>
  );
}
