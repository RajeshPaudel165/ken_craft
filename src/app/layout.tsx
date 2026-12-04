import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/playfair-display/wght-italic.css";
import "./globals.css";

export const metadata: Metadata = {
  // Demo build with sample data: keep it out of search engines until launch.
  robots: { index: false, follow: false },
  title: "KenCraft | Wholesale Sterling Silver Jewelry",
  description:
    "925 sterling silver jewelry from a New York wholesaler since 1984. Rings, earrings, pendants, chains, CZ, larimar and opal.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
