import Link from "next/link";
import { SiteFooter } from "@/components/InfoSections";

export const metadata = { title: "Page not found | KenCraft" };

const links = [
  { label: "Home", href: "/" },
  { label: "Departments", href: "/departments" },
  { label: "Collections", href: "/collections" },
  { label: "New arrivals", href: "/new-arrivals" },
  { label: "Search", href: "/search" },
  { label: "Contact", href: "/contact" },
];

export default function NotFound() {
  return (
    <>
    <main id="main" className="flex min-h-screen flex-col items-center justify-center bg-black px-6 text-center text-white">
      <p className="text-sm font-bold tracking-[0.25em]">KENCRAFT</p>
      <p className="serif-italic mt-10 text-7xl text-accent">404</p>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">We could not find that page.</h1>
      <p className="mt-3 max-w-sm text-sm text-white/60">
        It may have moved, or the link may be old. Try one of these instead.
      </p>
      <ul className="mt-8 flex max-w-md flex-wrap justify-center gap-2 text-sm">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="rounded-full border border-white/20 px-4 py-2 transition hover:bg-white hover:text-black">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </main>
    <SiteFooter />
    </>
  );
}
