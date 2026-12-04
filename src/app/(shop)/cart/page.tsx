import { CartView } from "@/components/CartView";
import { Container, PageTitle } from "@/components/ui";

export const metadata = { title: "Cart | KenCraft" };

export default function CartPage() {
  return (
    <>
      <PageTitle crumbs={[{ label: "Catalog", href: "/catalog" }, { label: "Cart" }]} eyebrow="Wholesale order" title="Your cart." />
      <Container>
        <CartView />
      </Container>
    </>
  );
}
