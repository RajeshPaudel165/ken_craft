"use client";

import { useMemo, useState } from "react";
import type { ProductView } from "@/lib/mock";
import { childDepartments, collections, topDepartments } from "@/lib/taxonomy";
import { ProductCard } from "./ProductCard";
import { QuickAdd } from "./QuickAdd";
import { btnGhost, inputCls } from "./ui";

type Props = {
  products: ProductView[];
  basePath: string; // where product links go: /products or /catalog
  initialQuery?: string;
  initialNew?: boolean;
  initialDept?: string;
  dense?: boolean;
};

const parentOf = (slug: string) => slug.split("-")[0];
const PAGE = 24;

export function CatalogBrowser({ products, basePath, initialQuery = "", initialNew = false, initialDept = "", dense = false }: Props) {
  const [q, setQ] = useState(initialQuery);
  const [dept, setDept] = useState(initialDept);
  const [coll, setColl] = useState("");
  const [stone, setStone] = useState("");
  const [finish, setFinish] = useState("");
  const [onlyNew, setOnlyNew] = useState(initialNew);
  const [sort, setSort] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const [showFilters, setShowFilters] = useState(false);

  const stones = useMemo(() => [...new Set(products.flatMap((p) => p.stones))].sort(), [products]);
  const finishes = useMemo(() => [...new Set(products.flatMap((p) => p.finishes))].sort(), [products]);

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return products.filter((p) => {
      if (needle && !(p.name.toLowerCase().includes(needle) || p.style.toLowerCase().includes(needle) || p.skus.some((s) => s.toLowerCase().includes(needle)))) return false;
      if (dept && parentOf(p.department) !== dept && p.department !== dept) return false;
      if (coll && !p.collections.includes(coll)) return false;
      if (stone && !p.stones.includes(stone)) return false;
      if (finish && !p.finishes.includes(finish)) return false;
      if (onlyNew && !p.isNew) return false;
      return true;
    });
  }, [products, q, dept, coll, stone, finish, onlyNew]);

  const clear = () => {
    setQ(""); setDept(""); setColl(""); setStone(""); setFinish(""); setOnlyNew(false); setLimit(PAGE);
  };

  const priced = products.some((p) => p.from !== undefined);
  const sorted = useMemo(() => {
    if (!sort) return results;
    return [...results].sort((a, b) =>
      sort === "name" ? a.name.localeCompare(b.name)
      : sort === "new" ? Number(b.isNew) - Number(a.isNew)
      : sort === "low" ? (a.from ?? 0) - (b.from ?? 0)
      : (b.from ?? 0) - (a.from ?? 0),
    );
  }, [results, sort]);
  // A new search or filter starts again from the first page.
  const narrow = <T,>(set: (value: T) => void) => (value: T) => {
    set(value);
    setLimit(PAGE);
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[220px_1fr] lg:gap-8">
      <button type="button" aria-expanded={showFilters} aria-controls="filters" onClick={() => setShowFilters(!showFilters)} className={`${btnGhost} lg:hidden`}>
        {showFilters ? "Hide filters" : "Search and filter"}
      </button>
      <aside id="filters" aria-label="Filters" className={`space-y-5 text-sm ${showFilters ? "" : "hidden lg:block"}`}>
        <div>
          <label htmlFor="cq" className="mb-1.5 block text-xs font-medium">Name or SKU</label>
          <input id="cq" value={q} onChange={(e) => narrow(setQ)(e.target.value)} placeholder="e.g. KC1002" className={inputCls} />
        </div>
        <Select label="Collection" value={coll} onChange={narrow(setColl)} options={collections.map((c) => [c.slug, c.name])} />
        <Select label="Stone" value={stone} onChange={narrow(setStone)} options={stones.map((s) => [s, s])} />
        <Select label="Finish" value={finish} onChange={narrow(setFinish)} options={finishes.map((s) => [s, s])} />
        <label className="flex items-center gap-2 text-xs">
          <input type="checkbox" checked={onlyNew} onChange={(e) => narrow(setOnlyNew)(e.target.checked)} className="size-4 accent-[#0066cc]" />
          New arrivals only
        </label>
        <button onClick={clear} className="text-xs text-accent">Clear filters</button>
      </aside>

      <section aria-live="polite" className="min-w-0">
        <div role="group" aria-label="Shop for" className="mb-3 flex flex-wrap gap-6 border-b border-hairline text-sm font-semibold uppercase tracking-wide">
          {[{ slug: "", name: "All" }, ...topDepartments].map((d) => {
            const on = parentOf(dept) === d.slug;
            return (
              <button key={d.slug} type="button" aria-pressed={on} onClick={() => narrow(setDept)(d.slug)} className={`-mb-px border-b-2 pb-3 uppercase ${on ? "border-black" : "border-transparent text-muted hover:text-black"}`}>
                {d.name}
              </button>
            );
          })}
        </div>
        {childDepartments(parentOf(dept)).length > 0 && (
          <div role="group" aria-label="Type" className="mb-4 flex flex-wrap gap-2 text-xs">
            {[{ slug: parentOf(dept), name: "View all" }, ...childDepartments(parentOf(dept))].map((c) => (
              <button key={c.slug} type="button" aria-pressed={dept === c.slug} onClick={() => narrow(setDept)(c.slug)} className={`rounded-full px-4 py-2 ${dept === c.slug ? "bg-black text-white" : "bg-surface hover:bg-hairline"}`}>
                {c.name}
              </button>
            ))}
          </div>
        )}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs">
          <p className="text-muted">{results.length} {results.length === 1 ? "style" : "styles"}</p>
          <label className="flex items-center gap-2">
            Sort
            <select value={sort} onChange={(e) => narrow(setSort)(e.target.value)} className="rounded-lg border border-hairline bg-white px-2 py-1.5">
              <option value="">Featured</option>
              <option value="new">New first</option>
              <option value="name">Name</option>
              {priced && <option value="low">Price: low to high</option>}
              {priced && <option value="high">Price: high to low</option>}
            </select>
          </label>
        </div>
        {results.length === 0 ? (
          <p className="rounded-3xl bg-surface p-10 text-center text-sm text-muted">No styles match. Try clearing a filter.</p>
        ) : (
          <ul className={`grid gap-4 ${dense ? "grid-cols-2 md:grid-cols-3 xl:grid-cols-4" : "grid-cols-2 md:grid-cols-3"}`}>
            {sorted.slice(0, limit).map((p) => (
              <li key={p.style}>
                <ProductCard p={p} href={`${basePath}/${p.style}`} />
                {p.quickSku && <QuickAdd sku={p.quickSku} />}
              </li>
            ))}
          </ul>
        )}
        {sorted.length > limit && (
          <button type="button" onClick={() => setLimit((n) => n + PAGE)} className={`${btnGhost} mx-auto mt-8 flex`}>
            Show more ({sorted.length - limit} left)
          </button>
        )}
      </section>
    </div>
  );
}

function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: (readonly [string, string])[] }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className={inputCls}>
        <option value="">All</option>
        {options.map(([v, l]) => (
          <option key={v} value={v}>{l}</option>
        ))}
      </select>
    </label>
  );
}
