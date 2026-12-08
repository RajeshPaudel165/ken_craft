import { Suspense } from "react";
import { SearchResults } from "@/components/SearchResults";
import { Container, PageTitle } from "@/components/ui";
import { requireApprovedBuyer } from "@/lib/auth/buyer";
import { getProducts } from "@/lib/data/catalog";
import { toView } from "@/lib/products";

export const metadata = { title: "Catalog | KenCraft" };

export default async function CatalogPage() {
  // Approved buyers only: this is the one place views carry prices.
  await requireApprovedBuyer();
  const views = (await getProducts()).map((p) => toView(p, true));
  return (
    <>
      <PageTitle eyebrow="Wholesale catalog" title="Catalog." sub="Search by name or SKU, then filter by department, collection, stone or finish." />
      <Container className="max-w-7xl">
        <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
          <SearchResults products={views} basePath="/catalog" dense />
        </Suspense>
      </Container>
    </>
  );
}
