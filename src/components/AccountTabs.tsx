"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { label: "Overview", href: "/account" },
  { label: "Orders", href: "/account/orders" },
  { label: "Saved items", href: "/account/saved" },
  { label: "Addresses", href: "/account/addresses" },
  { label: "Settings", href: "/account/settings" },
  { label: "Password", href: "/account/password" },
] as const;

export function AccountTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="Account sections" className="mb-8 flex flex-wrap gap-2 text-sm print:hidden">
      {tabs.map((t) => {
        const on = t.href === "/account" ? pathname === t.href : pathname.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={on ? "page" : undefined}
            className={`rounded-full px-4 py-2 ${on ? "bg-black text-white" : "bg-surface hover:bg-hairline"}`}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
