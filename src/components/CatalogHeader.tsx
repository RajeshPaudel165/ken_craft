import { getProducts } from "@/lib/catalog";
import { matchesSilver, silverGroups } from "@/lib/silver";
import { SiteHeader } from "./SiteHeader";

// Pass only navigation labels to the browser. Omit categories with no published styles.
export async function CatalogHeader({ buyer = false }: { buyer?: boolean }) {
  const products = await getProducts();
  const groups = silverGroups.filter(g => g.kind && products.some(p => matchesSilver(p, g)))
    .map(g => ({
      slug: g.slug,
      name: g.name,
      items: g.items.filter(i => products.some(p => matchesSilver(p, i))).map(({ name, slug }) => ({ name, slug })),
    }));
  return <SiteHeader buyer={buyer} groups={groups} departmentsInUse={[...new Set(products.map(p => p.department))]} />;
}
