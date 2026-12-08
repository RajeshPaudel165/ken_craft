import Link from "next/link";
import { notFound } from "next/navigation";
import { btnPrimary, Container, PageTitle } from "@/components/ui";
import { pdfCatalogs } from "@/lib/site";

export const metadata = { title: "Catalogs | KenCraft" };

export default function CatalogsPage() {
  if (pdfCatalogs.length === 0) notFound();
  return (
    <>
      <PageTitle crumbs={[{ label: "Home", href: "/" }, { label: "Catalogs" }]} eyebrow="Resources" title="PDF catalogs." sub="Download the line to browse offline or share with your team." />
      <Container>
        <ul className="grid gap-4 md:grid-cols-3">
          {pdfCatalogs.map((c) => (
            <li key={c.href} className="rounded-3xl bg-surface p-7">
              <h2 className="font-semibold">{c.name}</h2>
              <p className="mt-1 text-xs text-muted">{c.note}</p>
              <a href={c.href} className="mt-6 inline-block text-sm text-accent">Download PDF</a>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-sm text-muted">
          <span data-guest>Want prices? <Link href="/sign-up" className={`${btnPrimary} ml-2`}>Apply for wholesale</Link></span>
        </p>
      </Container>
    </>
  );
}
