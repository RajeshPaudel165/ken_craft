import Link from "next/link";
import { Container, PageTitle } from "@/components/ui";
import { productsInCollection } from "@/lib/catalog";
import { collections } from "@/lib/taxonomy";

export const metadata = { title: "Collections | KenCraft" };

export default async function CollectionsPage() {
  const counts = await Promise.all(collections.map(async (c) => (await productsInCollection(c.slug)).length));
  return (
    <>
      <PageTitle crumbs={[{ label: "Home", href: "/" }, { label: "Collections" }]} eyebrow="Shop" title="Collections." sub="A style can belong to more than one collection." />
      <Container>
        <ul className="grid gap-4 md:grid-cols-3">
          {collections.map((c, i) => (
            <li key={c.slug}>
              <Link href={`/collections/${c.slug}`} className={`${c.tile} flex h-64 flex-col justify-end rounded-3xl p-7`}>
                <h2 className="text-3xl font-bold">{c.name}</h2>
                <p className="mt-1 text-xs opacity-70">{c.blurb}</p>
                <p className="mt-3 text-xs font-medium">{counts[i]} styles ›</p>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </>
  );
}
