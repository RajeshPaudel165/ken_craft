import { CartView } from "@/components/CartView";
import { Container, PageTitle } from "@/components/ui";
import { requireBuyer } from "@/lib/buyer-auth";
import { getCart } from "@/lib/orders";

export const metadata = { title: "Cart | KenCraft" };

export default async function CartPage() {
  const buyer = await requireBuyer();
  const lines = await getCart(buyer.userId);
  return (
    <>
      <PageTitle crumbs={[{ label: "Catalog", href: "/catalog" }, { label: "Cart" }]} eyebrow="Wholesale order" title="Your cart." />
      <Container>
        <CartView lines={lines} />
      </Container>
    </>
  );
}
