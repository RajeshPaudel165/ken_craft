import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductGallery } from "@/components/ProductGallery";
import { Breadcrumbs, btnPrimary, btnGhost, Container, LockNote, type Crumb } from "@/components/ui";
import { findProduct, getProducts } from "@/lib/catalog";
import { toPublic } from "@/lib/mock";
import { findDepartment } from "@/lib/taxonomy";

type Params = { style: string };

export async function generateStaticParams(): Promise<Params[]> {
  const styles = (await getProducts()).map((p) => ({ style: p.style }));
  return styles.length ? styles : [{ style: "none" }]; // at least one is required
}

// Public preview. Uses toPublic(), so wholesale prices never reach this page.
export default async function PublicProductPage({ params }: { params: Promise<Params> }) {
  const { style } = await params;
  const found = await findProduct(style);
  if (!found) notFound();
  const p = toPublic(found);
  const dept = findDepartment(p.department);
  const parent = dept && "parent" in dept ? findDepartment(dept.parent) : undefined;
  const crumbs: Crumb[] = [
    { label: "Home", href: "/" },
    { label: "Departments", href: "/departments" },
    ...(parent ? [{ label: parent.name, href: `/departments/${parent.slug}` }] : []),
    ...(dept ? [{ label: dept.name, href: `/departments/${dept.slug}` }] : []),
    { label: p.name },
  ];

  return (
    <Container className="pt-12">
      <div className="mb-6">
        <Breadcrumbs crumbs={crumbs} />
      </div>
      <div className="grid grid-cols-1 gap-10 md:grid-cols-2 [&>*]:min-w-0">
        <ProductGallery kind={p.art} seed={p.style} collection={p.collections[0]} alt={p.name} count={3} images={p.images} />
        <div>
          {p.isNew && <span className="rounded-full bg-[#c4401d] px-2 py-0.5 text-[9px] font-bold text-white">NEW</span>}
          <h1 className="mt-2 text-4xl font-bold tracking-tight">{p.name}</h1>
          <p className="mt-1 text-sm text-muted">Style {p.style}</p>
          <p className="mt-4 text-sm">{p.description}</p>
          <LockNote className="mt-5 text-sm" />
          <div className="mt-6 overflow-hidden rounded-2xl border border-hairline">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface text-muted">
                <tr><th className="p-3">SKU</th><th className="p-3">Size</th><th className="p-3">Stone</th><th className="p-3">Finish</th></tr>
              </thead>
              <tbody>
                {p.variants.map((v) => (
                  <tr key={v.sku} className="border-t border-hairline">
                    <td className="p-3 font-medium">{v.sku}</td>
                    <td className="p-3">{v.size ?? "-"}
                  {v.height && <div>Height {v.height}</div>}
                  {v.weight && <div>Weight {v.weight}</div>}
                  {v.dimensions && <div>Dimensions {v.dimensions}</div>}</td>
                    <td className="p-3">{v.stone ?? "-"}</td>
                    <td className="p-3">{v.finish ?? "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-6 flex gap-3">
            <Link href="/sign-up" className={btnPrimary}>Apply for wholesale</Link>
            <Link href="/sign-in" className={btnGhost}>Sign in to see prices</Link>
          </div>
        </div>
      </div>
    </Container>
  );
}
