import Image from "next/image";
import Link from "next/link";
import { Container, PageTitle } from "@/components/ui";
import { getProducts } from "@/lib/catalog";
import { collections } from "@/lib/taxonomy";

export const metadata = { title: "Collections | KenCraft" };

export default async function CollectionsPage() {
  const products = await getProducts();
  return (
    <>
      <PageTitle crumbs={[{ label: "Home", href: "/" }, { label: "Collections" }]} eyebrow="Shop" title="Collections." sub="Browse sterling silver by material, finish and design." />
      <Container>
        <ul className="grid gap-4 md:grid-cols-3">
          {collections.map(c => {
            const styles = products.filter(p => p.collections.includes(c.slug));
            const image = styles.find(p => p.images?.length)?.images?.[0];
            return (
            <li key={c.slug}>
              <Link href={`/collections/${c.slug}`} className="group flex h-full flex-col rounded-3xl border border-hairline p-6 hover:shadow-md">
                {image && <div className="relative mb-5 h-48">
                  <Image src={image} alt="" fill sizes="(min-width: 768px) 28vw, 80vw" className="object-contain transition group-hover:scale-105" />
                </div>}
                <h2 className="text-3xl font-bold">{c.name}</h2>
                <p className="mt-1 text-xs opacity-70">{c.blurb}</p>
                <p className="mt-3 text-xs font-medium">{styles.length} styles ›</p>
              </Link>
            </li>
          );})}
        </ul>
      </Container>
    </>
  );
}
