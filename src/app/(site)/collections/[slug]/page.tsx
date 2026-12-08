import { notFound } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { Container, PageTitle } from "@/components/ui";
import { getProductsInCollection } from "@/lib/data/catalog";
import { toView } from "@/lib/products";
import { collections, findCollection } from "@/lib/taxonomy";

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return collections.map((c) => ({ slug: c.slug }));
}

export default async function CollectionPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const coll = findCollection(slug);
  if (!coll) notFound();
  const items = (await getProductsInCollection(slug)).map((p) => toView(p));

  return (
    <>
      <PageTitle
        crumbs={[{ label: "Home", href: "/" }, { label: "Collections", href: "/collections" }, { label: coll.name }]}
        eyebrow="Collection"
        title={coll.name}
        sub={coll.blurb}
      />
      <Container>
        <ul data-stagger className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {items.map((p) => (
            <li key={p.style}>
              <ProductCard p={p} href={`/products/${p.style}`} />
            </li>
          ))}
        </ul>
      </Container>
    </>
  );
}
