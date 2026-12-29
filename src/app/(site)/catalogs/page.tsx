import Link from "next/link";
import { CatalogBooks } from "@/components/CatalogBooks";
import { btnPrimary, Container, PageTitle } from "@/components/ui";

export const metadata = { title: "Catalogs | KenCraft" };

export default function CatalogsPage() {
  return (
    <>
      <PageTitle crumbs={[{ label: "Home", href: "/" }, { label: "Catalogs" }]} eyebrow="Collections" title="Digital catalogs." sub="Select a cover to open the full catalog in a new tab." />
      <Container>
        <CatalogBooks />
        <p className="mt-8 text-sm text-muted">
          <span data-guest>Want prices? <Link href="/sign-up" className={`${btnPrimary} ml-2`}>Apply for wholesale</Link></span>
        </p>
      </Container>
    </>
  );
}
