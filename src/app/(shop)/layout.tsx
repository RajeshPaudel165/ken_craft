import { Suspense } from "react";
import { SiteFooter } from "@/components/InfoSections";
import { CatalogHeader } from "@/components/CatalogHeader";

// Signed-in customer area. Each page calls requireBuyer() itself, because a layout
// does not run again when you move between pages.
export default function ShopLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Suspense fallback={<div className="h-[8.75rem] bg-white xl:h-44" />}>
        <CatalogHeader buyer />
      </Suspense>
      <main id="main" className="flex-1">
        <Suspense fallback={<p className="p-12 text-center text-sm text-muted">Loading…</p>}>{children}</Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
