import Link from "next/link";
import { stockLabel } from "@/lib/customer";
import type { ProductView } from "@/lib/mock";
import { collections } from "@/lib/taxonomy";
import { PhotoFill } from "./PhotoFill";
import { LockNote, money } from "./ui";

const tintFor = (p: ProductView) => {
  const c = p.collections[0];
  if (c === "larimar") return "bg-larimar";
  if (c === "opal") return "bg-opal";
  if (c === "cz") return "bg-[#e6e6ea]";
  if (p.department.startsWith("men")) return "bg-[#e4e4e8]";
  if (p.department === "kids") return "bg-kids";
  if (p.department === "chain") return "bg-chains";
  return "bg-ladies";
};

export function ProductCard({ p, href }: { p: ProductView; href: string }) {
  const coll = collections.find((c) => c.slug === p.collections[0])?.name;
  return (
    <Link href={href} data-tilt className="group block rounded-3xl border border-hairline p-3 transition hover:shadow-md">
      <div className={`${tintFor(p)} relative aspect-square overflow-hidden rounded-2xl`}>
        {p.isNew && (
          <span className="absolute left-3 top-3 z-10 rounded-full bg-[#c4401d] px-2 py-0.5 text-[9px] font-bold text-white">
            NEW
          </span>
        )}
        <PhotoFill
          src={p.image}
          kind={p.art}
          seed={p.style}
          collection={p.collections[0]}
          alt={p.name}
          sizes="(min-width: 1280px) 20vw, (min-width: 768px) 30vw, 50vw"
          className="transition duration-500 group-hover:scale-105"
        />
      </div>
      <div className="p-2 pt-3">
        {coll && <p className="text-[10px] uppercase tracking-wide text-muted">{coll}</p>}
        <p className="text-sm font-semibold">{p.name}</p>
        <p className="text-[11px] text-muted">Style {p.style}</p>
        {p.from !== undefined ? (
          <p className="mt-2 text-sm font-medium">
            From {money(p.from)}
            {p.stock && <span className={`ml-2 text-[11px] ${p.stock === "out" ? "text-[#9b2c1f]" : "text-muted"}`}>{stockLabel[p.stock]}</span>}
          </p>
        ) : (
          p.quote ? <p className="mt-2 text-sm">Price on request</p> : <LockNote className="mt-2" />
        )}
      </div>
    </Link>
  );
}
