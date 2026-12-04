"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { label: "Dashboard", href: "/admin", roles: "all" },
  { label: "Accounts", href: "/admin/accounts", roles: "account" },
  { label: "Catalog", href: "/admin/catalog", roles: "catalog" },
  { label: "Orders", href: "/admin/orders", roles: "order" },
  { label: "Staff", href: "/admin/staff", roles: "manager" },
  { label: "Audit log", href: "/admin/audit-log", roles: "manager" },
] as const;

export function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="space-y-1 text-sm">
      {items.map((i) => {
        const active = i.href === "/admin" ? path === "/admin" : path.startsWith(i.href);
        return (
          <Link
            key={i.href}
            href={i.href}
            aria-current={active ? "page" : undefined}
            className={`flex items-center justify-between rounded-xl px-3 py-2 ${active ? "bg-white text-black" : "text-white/70 hover:bg-white/10"}`}
          >
            {i.label}
            <span className="text-[9px] uppercase opacity-50">{i.roles}</span>
          </Link>
        );
      })}
    </nav>
  );
}
