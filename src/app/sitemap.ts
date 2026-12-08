import { pdfCatalogs } from "@/lib/site";
import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/catalog";
import { silverGroups } from "@/lib/silver";
import { collections, departments } from "@/lib/taxonomy";

// Public pages only. Empty until SITE_URL says what the site's address is.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.SITE_URL;
  if (!base) return [];
  const paths = [
    "/",
    ...["departments", "collections", "new-arrivals", ...(pdfCatalogs.length ? ["catalogs"] : []), "trade-shows", "faq", "contact", "sign-up"].map((p) => `/${p}`),
    ...departments.map((d) => `/departments/${d.slug}`),
    ...collections.map((c) => `/collections/${c.slug}`),
    ...silverGroups.flatMap((g) => [g, ...g.items]).map((i) => `/silver/${i.slug}`),
    ...(await getProducts()).map((p) => `/products/${encodeURIComponent(p.style)}`),
  ];
  return paths.map((path) => ({ url: new URL(path, base).toString() }));
}
