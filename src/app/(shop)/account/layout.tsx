import Link from "next/link";
import { Container, PageTitle } from "@/components/ui";
import { demoBuyer } from "@/lib/mock";

const tabs = [
  { label: "Overview", href: "/account" },
  { label: "Orders", href: "/account/orders" },
  { label: "Addresses", href: "/account/addresses" },
] as const;

export default function AccountLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <PageTitle crumbs={[{ label: "Catalog", href: "/catalog" }, { label: "Account" }]} eyebrow={demoBuyer.company} title="Your account." />
      <Container>
        <nav aria-label="Account" className="mb-8 flex gap-2 text-sm">
          {tabs.map((t) => (
            <Link key={t.href} href={t.href} className="rounded-full bg-surface px-4 py-2 hover:bg-hairline">
              {t.label}
            </Link>
          ))}
        </nav>
        {children}
      </Container>
    </>
  );
}
