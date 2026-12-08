import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { Container, PageTitle } from "@/components/ui";
import { getProducts } from "@/lib/catalog";
import { toView } from "@/lib/mock";
import { findSilver, matchesSilver, silverGroups } from "@/lib/silver";

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return silverGroups.flatMap((g) => [g, ...g.items]).map((i) => ({ slug: i.slug }));
}

export default async function SilverCategoryPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const found = findSilver(slug);
  if (!found) notFound();
  const { group, item } = found;
  // The collections column has no single kind, so its heading means "any of these".
  const wanted = item === group && !group.kind ? group.items : [item];
  // Public page: toView without prices.
  const items = (await getProducts()).filter((p) => wanted.some((w) => matchesSilver(p, w))).map((p) => toView(p));

  return (
    <>
      <PageTitle
        crumbs={[
          { label: "Home", href: "/" },
          ...(item === group ? [] : [{ label: group.name, href: `/silver/${group.slug}` }]),
          { label: item.name },
        ]}
        eyebrow="Silver jewelry"
        title={item.name}
        sub="Wholesale prices open once your account is approved."
      />
      <Container>
        <ul className="mb-8 flex flex-wrap gap-2 text-xs">
          {[group, ...group.items].map((c) => (
            <li key={c.slug}>
              <Link
                href={`/silver/${c.slug}`}
                aria-current={c.slug === slug ? "page" : undefined}
                className={`block rounded-full px-4 py-2 ${c.slug === slug ? "bg-black text-white" : "bg-surface hover:bg-hairline"}`}
              >
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
        <p className="mb-4 text-xs text-muted">{items.length} {items.length === 1 ? "style" : "styles"}</p>
        <ul data-stagger className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {items.map((p) => (
            <li key={p.style}>
              <ProductCard p={p} href={`/products/${p.style}`} />
            </li>
          ))}
        </ul>
        {items.length === 0 && <p className="text-sm text-muted">No styles here yet.</p>}
      </Container>
    </>
  );
}
