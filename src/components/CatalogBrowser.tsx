"use client";

import { useMemo, useState } from "react";
import type { ProductView } from "@/lib/products";
import { collections, topDepartments } from "@/lib/taxonomy";
import { ProductCard } from "./ProductCard";
import { inputCls } from "./ui";

type Props = {
  products: ProductView[];
  basePath: string; // where product links go: /products or /catalog
  initialQuery?: string;
  initialNew?: boolean;
  dense?: boolean;
};

const parentOf = (slug: string) => slug.split("-")[0];

export function CatalogBrowser({ products, basePath, initialQuery = "", initialNew = false, dense = false }: Props) {
  const [q, setQ] = useState(initialQuery);
  const [dept, setDept] = useState("");
  const [coll, setColl] = useState("");
  const [stone, setStone] = useState("");
  const [finish, setFinish] = useState("");
  const [onlyNew, setOnlyNew] = useState(initialNew);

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
    setQ(""); setDept(""); setColl(""); setStone(""); setFinish(""); setOnlyNew(false);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
      <aside aria-label="Filters" className="space-y-5 text-sm">
        <div>
          <label htmlFor="cq" className="mb-1.5 block text-xs font-medium">Name or SKU</label>
          <input id="cq" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. KC1002" className={inputCls} />
        </div>
        <Select label="Department" value={dept} onChange={setDept} options={topDepartments.map((d) => [d.slug, d.name])} />
        <Select label="Collection" value={coll} onChange={setColl} options={collections.map((c) => [c.slug, c.name])} />
        <Select label="Stone" value={stone} onChange={setStone} options={stones.map((s) => [s, s])} />
        <Select label="Finish" value={finish} onChange={setFinish} options={finishes.map((s) => [s, s])} />
        <label className="flex items-center gap-2 text-xs">
          <input type="checkbox" checked={onlyNew} onChange={(e) => setOnlyNew(e.target.checked)} className="size-4 accent-[#0066cc]" />
          New arrivals only
        </label>
        <button onClick={clear} className="text-xs text-accent">Clear filters</button>
      </aside>

      <section aria-live="polite">
        <p className="mb-4 text-xs text-muted">{results.length} {results.length === 1 ? "style" : "styles"}</p>
        {results.length === 0 ? (
          <p className="rounded-3xl bg-surface p-10 text-center text-sm text-muted">No styles match. Try clearing a filter.</p>
        ) : (
          <ul className={`grid gap-4 ${dense ? "grid-cols-2 md:grid-cols-3 xl:grid-cols-4" : "grid-cols-2 md:grid-cols-3"}`}>
            {results.map((p) => (
              <li key={p.style}>
                <ProductCard p={p} href={`${basePath}/${p.style}`} />
              </li>
            ))}
          </ul>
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
