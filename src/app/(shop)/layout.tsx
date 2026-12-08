import { Suspense } from "react";
import { SiteFooter } from "@/components/InfoSections";
import { SiteHeader } from "@/components/SiteHeader";
import { requireApprovedBuyer } from "@/lib/auth/buyer";
import { getCartLines } from "@/lib/data/cart";

// Signed-in buyer area. No session goes to /sign-in, no business details to /sign-up,
// and an account that is not approved to /apply/submitted. Each page and server action
// checks again (requireApprovedBuyer), so this layout is not the only protection.
export default function ShopLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense fallback={<><div className="h-16 bg-black" /><main id="main" className="min-h-[60vh] flex-1" /></>}>
      <ShopShell>{children}</ShopShell>
    </Suspense>
  );
}

async function ShopShell({ children }: { children: React.ReactNode }) {
  const { buyer } = await requireApprovedBuyer();
  const lines = await getCartLines(buyer.userId);
  return (
    <>
      <SiteHeader buyer cartCount={lines.length} />
      <main id="main" className="flex-1">{children}</main>
      <SiteFooter />
    </>
  );
}
