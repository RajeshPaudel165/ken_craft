import { notFound } from "next/navigation";
import { AddToCart } from "@/components/AddToCart";
import { ProductGallery } from "@/components/ProductGallery";
import { Breadcrumbs, Container } from "@/components/ui";
import { findProduct, products } from "@/lib/catalog";

type Params = { style: string };

export function generateStaticParams(): Params[] {
  return products.map((p) => ({ style: p.style }));
}

// Private product page: prices come from the full Product, so this route
// must only render for an approved buyer once auth is connected.
export default async function CatalogProductPage({ params }: { params: Promise<Params> }) {
  const { style } = await params;
  const p = findProduct(style);
  if (!p) notFound();

  return (
    <Container className="max-w-7xl pt-12">
      <div className="mb-6">
        <Breadcrumbs crumbs={[{ label: "Catalog", href: "/catalog" }, { label: p.name }]} />
      </div>
      <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <ProductGallery kind={p.art} seed={p.style} collection={p.collections[0]} alt={p.name} count={4} images={p.images} />
          {!p.images && <p className="mt-2 text-[11px] text-muted">Zoomable photos will replace these placeholders.</p>}
        </div>
        <div>
          {p.isNew && <span className="rounded-full bg-[#c4401d] px-2 py-0.5 text-[9px] font-bold text-white">NEW</span>}
          <h1 className="mt-2 text-4xl font-bold tracking-tight">{p.name}</h1>
          <p className="mt-1 text-sm text-muted">Style {p.style}</p>
          <p className="mt-4 text-sm">{p.description}</p>
          <div className="mt-6">
            <AddToCart variants={p.variants} />
          </div>
        </div>
      </div>
    </Container>
  );
}
