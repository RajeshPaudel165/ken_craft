import { SiteFooter } from "@/components/InfoSections";
import { SiteHeader } from "@/components/SiteHeader";
import { demoCart } from "@/lib/mock";

// Signed-in buyer area. When auth lands, this layout becomes the guard:
// no session, or an account that is not approved, redirects to /sign-in.
export default function ShopLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SiteHeader buyer cartCount={demoCart.length} />
      <div className="bg-[#fff4d6] px-4 py-1.5 text-center text-[11px] text-[#7a5a00]">
        Demo mode: sample products and prices. Sign-in is not connected yet.
      </div>
      <main id="main" className="flex-1">{children}</main>
      <SiteFooter />
    </>
  );
}
