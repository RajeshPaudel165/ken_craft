import type { StaffRole } from "./session";

// Which staff roles may open each admin section. Managers can open everything.
// The nav is built from this, and every page checks it again on the server.
export const adminSections = [
  { key: "dashboard", label: "Dashboard", href: "/admin", roles: ["manager", "account", "catalog", "order"] },
  { key: "accounts", label: "Accounts", href: "/admin/accounts", roles: ["manager", "account"] },
  {
    key: "catalog",
    label: "Catalog",
    href: "/admin/catalog",
    roles: ["manager", "catalog"],
    children: [
      { label: "New product", href: "/admin/catalog/new" },
      { label: "Import Excel", href: "/admin/catalog/import" },
    ],
  },
  { key: "orders", label: "Orders", href: "/admin/orders", roles: ["manager", "order"] },
  { key: "sales", label: "Sales", href: "/admin/sales", roles: ["manager"] },
  { key: "messages", label: "Messages", href: "/admin/messages", roles: ["manager", "account"] },
  { key: "staff", label: "Staff", href: "/admin/staff", roles: ["manager"] },
  { key: "audit", label: "Audit log", href: "/admin/audit-log", roles: ["manager"] },
] as const satisfies readonly {
  key: string;
  label: string;
  href: string;
  roles: readonly StaffRole[];
  children?: readonly { label: string; href: string }[];
}[];

export type SectionKey = (typeof adminSections)[number]["key"];

export const roleLabel: Record<StaffRole, string> = {
  manager: "Manager",
  account: "Accounts",
  catalog: "Catalog",
  order: "Orders",
};

export function canAccess(role: StaffRole, key: SectionKey): boolean {
  const section = adminSections.find((s) => s.key === key);
  return !!section && (section.roles as readonly StaffRole[]).includes(role);
}
