import { CartView } from "@/components/CartView";
import { Container, PageTitle } from "@/components/ui";
import { requireApprovedBuyer } from "@/lib/auth/buyer";
import { getCartLines } from "@/lib/data/cart";
import { getThumbs } from "@/lib/data/catalog";

export const metadata = { title: "Cart | KenCraft" };

export default async function CartPage() {
  const { buyer } = await requireApprovedBuyer();
  const [lines, thumbs] = await Promise.all([getCartLines(buyer.userId), getThumbs()]);
  return (
    <>
      <PageTitle crumbs={[{ label: "Catalog", href: "/catalog" }, { label: "Cart" }]} eyebrow="Wholesale order" title="Your cart." />
      <Container>
        <CartView lines={lines.map((l) => ({ ...l, ...thumbs[l.sku] }))} />
      </Container>
    </>
  );
}
