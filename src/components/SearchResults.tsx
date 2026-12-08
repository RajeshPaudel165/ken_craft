"use client";

import { useSearchParams } from "next/navigation";
import { CatalogBrowser } from "./CatalogBrowser";
import type { ProductView } from "@/lib/products";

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
  // key resets the browser's local state when the URL query changes
  return (
    <CatalogBrowser
      key={`${q}|${onlyNew}`}
      products={products}
      basePath={basePath}
      initialQuery={q}
      initialNew={onlyNew}
      dense={dense}
    />
  );
}
