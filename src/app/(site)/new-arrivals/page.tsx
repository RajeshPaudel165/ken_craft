import { ProductCard } from "@/components/ProductCard";
import { Container, PageTitle } from "@/components/ui";
import { newArrivalProducts } from "@/lib/catalog";
import { toView } from "@/lib/mock";

export const metadata = { title: "New arrivals | KenCraft" };

export default async function NewArrivalsPage() {
  const items = (await newArrivalProducts()).map((p) => toView(p));
  return (
    <>
      <PageTitle crumbs={[{ label: "Home", href: "/" }, { label: "New arrivals" }]} eyebrow="Just added" title="New arrivals." sub="The latest styles from KenCraft. Wholesale prices open once your account is approved." />
      <Container>
        {!items.length && <p>Check back soon for new styles.</p>}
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
