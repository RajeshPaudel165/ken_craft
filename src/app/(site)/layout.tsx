import { SiteFooter } from "@/components/InfoSections";
import { CatalogHeader } from "@/components/CatalogHeader";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <CatalogHeader />
      <main id="main" className="flex-1">{children}</main>
      <SiteFooter />
    </>
  );
}
