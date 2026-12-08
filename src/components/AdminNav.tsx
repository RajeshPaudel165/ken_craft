"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOutAction } from "@/app/admin/actions";

type NavLink = { label: string; href: string };
type Item = NavLink & { children?: NavLink[]; badge?: number };

export function AdminNav({ items }: { items: Item[] }) {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="space-y-1 text-sm">
      {items.map((i) => {
        // A sub-page that has its own entry highlights that entry, not its parent.
        const inChild = i.children?.some((c) => path === c.href);
        const active = !inChild && (i.href === "/admin" ? path === "/admin" : path.startsWith(i.href));
        return (
          <div key={i.href} className="space-y-1">
            <Link
              href={i.href}
              aria-current={active ? "page" : undefined}
              className={`block rounded-xl px-3 py-2 ${active ? "bg-white text-black" : "text-white/70 hover:bg-white/10"}`}
            >
              {i.label}
              {!!i.badge && (
                <span className="float-right rounded-full bg-accent px-2 text-[11px] leading-5 text-white">
                  {i.badge}
                  <span className="sr-only"> waiting</span>
                </span>
              )}
            </Link>
            {i.children?.map((c) => (
              <Link
                key={c.href}
                href={c.href}
                aria-current={path === c.href ? "page" : undefined}
                className={`ml-3 block rounded-xl px-3 py-1.5 text-xs ${path === c.href ? "bg-white text-black" : "text-white/55 hover:bg-white/10"}`}
              >
                {c.label}
              </Link>
            ))}
          </div>
        );
      })}
    </nav>
  );
}

// Phone layout: a top bar with a dropdown. Keyed by path so it closes after you pick a page.
export function AdminMobileMenu({ items, name, role, siteUrl }: { items: Item[]; name: string; role: string; siteUrl: string }) {
  const path = usePathname();
  return (
    <details key={path} className="relative">
      <summary className="cursor-pointer list-none rounded-full border border-white/25 px-4 py-1.5 text-xs">Menu</summary>
      <div className="absolute right-0 top-full mt-2 w-64 space-y-3 rounded-2xl bg-black p-4 shadow-2xl ring-1 ring-white/15">
        <p className="px-3 text-xs text-white/60">
          {name} · {role}
        </p>
        <AdminNav items={items} />
        <div className="space-y-1 border-t border-white/10 pt-3 text-xs">
          <a href={siteUrl} className="block rounded-xl px-3 py-2 text-white/70 hover:bg-white/10">View site ↗</a>
          <form action={signOutAction}>
            <button className="block w-full rounded-xl px-3 py-2 text-left text-white/70 hover:bg-white/10">Sign out</button>
          </form>
        </div>
      </div>
    </details>
  );
}
