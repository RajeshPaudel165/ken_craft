import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.SITE_URL;
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/account", "/cart", "/checkout", "/catalog$", "/catalog/", "/reset-password"] },
    ...(base ? { sitemap: new URL("/sitemap.xml", base).toString() } : {}),
  };
}
