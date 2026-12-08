import { Suspense } from "react";
import { SearchResults } from "@/components/SearchResults";
import { Container, PageTitle } from "@/components/ui";
import { getProducts } from "@/lib/data/catalog";
import { toView } from "@/lib/products";

export const metadata = { title: "Search | KenCraft" };

export default async function SearchPage() {
  // Public search: views are built without prices.
  const views = (await getProducts()).map((p) => toView(p));
  return (
    <>
      <PageTitle crumbs={[{ label: "Home", href: "/" }, { label: "Search" }]} eyebrow="Search" title="Find a style." sub="Search by style name or SKU. Partial SKUs work." />
      <Container>
        <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
          <SearchResults products={views} />
        </Suspense>
      </Container>
    </>
  );
}
