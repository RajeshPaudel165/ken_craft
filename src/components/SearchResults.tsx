"use client";

import { useSearchParams } from "next/navigation";
import { CatalogBrowser } from "./CatalogBrowser";
import type { ProductView } from "@/lib/mock";

export function SearchResults({
  products,
  basePath = "/products",
  dense = false,
}: {
  products: ProductView[];
  basePath?: string;
  dense?: boolean;
}) {
  const params = useSearchParams();
  const q = params.get("q") ?? "";
  const onlyNew = params.get("new") === "1";
  const dept = params.get("dept") ?? "";
  // key resets the browser's local state when the URL query changes
  return (
    <CatalogBrowser
      key={`${q}|${onlyNew}|${dept}`}
      initialDept={dept}
      products={products}
      basePath={basePath}
      initialQuery={q}
      initialNew={onlyNew}
      dense={dense}
    />
  );
}
