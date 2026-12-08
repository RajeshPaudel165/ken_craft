import { Suspense } from "react";
import { SiteFooter } from "@/components/InfoSections";
import { SiteHeader } from "@/components/SiteHeader";

// Signed-in customer area. Each page calls requireBuyer() itself, because a layout
// does not run again when you move between pages.
export default function ShopLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Suspense fallback={<div className="h-[8.75rem] bg-white xl:h-44" />}>
        <SiteHeader buyer />
      </Suspense>
      <div className="bg-[#fff4d6] px-4 py-1.5 text-center text-[11px] text-[#7a5a00] print:hidden">
        Preview: the products and prices shown are samples.
      </div>
      <main id="main" className="flex-1">
        <Suspense fallback={<p className="p-12 text-center text-sm text-muted">Loading…</p>}>{children}</Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
