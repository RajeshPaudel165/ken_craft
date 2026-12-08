import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Short, memorable addresses for the staff sign-in page.
  async redirects() {
    return [
      { source: "/staff", destination: "/admin/sign-in", permanent: false },
      { source: "/admin/login", destination: "/admin/sign-in", permanent: false },
    ];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
