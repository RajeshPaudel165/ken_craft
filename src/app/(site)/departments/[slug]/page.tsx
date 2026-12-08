import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { Container, PageTitle, type Crumb } from "@/components/ui";
import { getProductsInDepartment } from "@/lib/data/catalog";
import { toView } from "@/lib/products";
import { childDepartments, departments, findDepartment } from "@/lib/taxonomy";

type Params = { slug: string };

// Every department, including sub-departments like ladies-rings, has its own page.
export function generateStaticParams(): Params[] {
  return departments.map((d) => ({ slug: d.slug }));
}

export default async function DepartmentPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const dept = findDepartment(slug);
  if (!dept) notFound();

  const parent = "parent" in dept ? findDepartment(dept.parent) : undefined;
  const subs = childDepartments(slug);
  // Siblings let you hop between sub-departments without going back up.
  const siblings = parent ? childDepartments(parent.slug) : [];
  // Public page: toView without prices.
  const items = (await getProductsInDepartment(slug)).map((p) => toView(p));

  const crumbs: Crumb[] = [
    { label: "Home", href: "/" },
    { label: "Departments", href: "/departments" },
    ...(parent ? [{ label: parent.name, href: `/departments/${parent.slug}` }] : []),
    { label: dept.name },
  ];

  const chips = subs.length > 0 ? subs : siblings;

  return (
    <>
      <PageTitle
        crumbs={crumbs}
        eyebrow={parent ? parent.name : "Department"}
        title={dept.name}
        sub={dept.blurb || parent?.blurb}
      />
      <Container>
        {chips.length > 0 && (
          <ul className="mb-8 flex flex-wrap gap-2 text-xs">
            {parent && (
              <li>
                <Link href={`/departments/${parent.slug}`} className="rounded-full bg-surface px-4 py-2 hover:bg-hairline">
                  All {parent.name.toLowerCase()}
                </Link>
              </li>
            )}
            {chips.map((s) => (
              <li key={s.slug}>
                <Link
                  href={`/departments/${s.slug}`}
                  aria-current={s.slug === slug ? "page" : undefined}
                  className={`rounded-full px-4 py-2 ${s.slug === slug ? "bg-black text-white" : "bg-surface hover:bg-hairline"}`}
                >
                  {s.name}
                </Link>
              </li>
            ))}
          </ul>
        )}
        <ul data-stagger className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {items.map((p) => (
            <li key={p.style}>
              <ProductCard p={p} href={`/products/${p.style}`} />
            </li>
          ))}
        </ul>
        {items.length === 0 && <p className="text-sm text-muted">No styles here yet.</p>}
      </Container>
    </>
  );
}
