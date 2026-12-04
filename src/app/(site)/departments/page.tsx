import Image from "next/image";
import Link from "next/link";
import { Container, PageTitle } from "@/components/ui";
import { collectionTiles } from "@/lib/site";

export const metadata = { title: "Departments | KenCraft" };

export default function DepartmentsPage() {
  const depts = collectionTiles.filter((t) => t.kind === "Department");
  return (
    <>
      <PageTitle crumbs={[{ label: "Home", href: "/" }, { label: "Departments" }]} eyebrow="Shop" title="Departments." sub="Browse the line by who it is for. Wholesale prices open once your account is approved." />
      <Container>
        <ul className="grid gap-4 sm:grid-cols-2">
          {depts.map((d) => (
            <li key={d.title}>
              <Link href={d.href} className={`${d.tile} group relative flex h-64 flex-col justify-end overflow-hidden rounded-3xl p-7`}>
                <Image
                  src={d.photo.src}
                  alt={d.photo.alt}
                  fill
                  sizes="(min-width: 640px) 50vw, 100vw"
                  style={{ objectPosition: d.photo.position }}
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
                <div aria-hidden="true" className={`absolute inset-0 ${d.photo.scrim}`} />
                <div className="relative z-10">
                  <h2 className="text-2xl font-bold">{d.title}</h2>
                  <p className="mt-1 max-w-[55%] text-xs opacity-70">{d.blurb}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </>
  );
}
