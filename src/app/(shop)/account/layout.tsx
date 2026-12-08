import { requireBuyer } from "@/lib/buyer-auth";
import { AccountTabs } from "@/components/AccountTabs";
import { Container, PageTitle } from "@/components/ui";

export default async function AccountLayout({ children }: LayoutProps<"/">) {
  const buyer = await requireBuyer();
  return (
    <>
      <PageTitle crumbs={[{ label: "Home", href: "/" }, { label: "Account" }]} eyebrow={buyer.company} title="Your account." />
      <Container>
        <AccountTabs />
        {children}
      </Container>
    </>
  );
}
