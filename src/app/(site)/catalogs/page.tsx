import Link from "next/link";
import { btnPrimary, Container, PageTitle } from "@/components/ui";

export const metadata = { title: "Catalogs | KenCraft" };

const catalogs = [
  { name: "Full line catalog", note: "Every department and collection." },
  { name: "Larimar collection", note: "Pendants, rings and earrings." },
  { name: "Opal and CZ", note: "Stone-set styles." },
];

export default function CatalogsPage() {
  return (
    <>
      <PageTitle crumbs={[{ label: "Home", href: "/" }, { label: "Catalogs" }]} eyebrow="Resources" title="PDF catalogs." sub="Download the line to browse offline or share with your team." />
      <Container>
        <ul className="grid gap-4 md:grid-cols-3">
          {catalogs.map((c) => (
            <li key={c.name} className="rounded-3xl bg-surface p-7">
              <h2 className="font-semibold">{c.name}</h2>
              <p className="mt-1 text-xs text-muted">{c.note}</p>
              <p className="mt-6 text-xs text-muted">[PDF to be supplied]</p>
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
