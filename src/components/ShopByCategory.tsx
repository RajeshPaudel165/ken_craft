import Image from "next/image";
import Link from "next/link";

const categories = [
  { title: "Women's jewelry", href: "/departments/ladies", photo: "/items/LA10492.webp" },
  { title: "Men's jewelry", href: "/departments/men", photo: "/items/BL001.webp" },
  { title: "Chains", href: "/collections/chains", photo: "/items/ICE2.webp" },
  { title: "Cubic zirconia", href: "/collections/cz", photo: "/items/CZ30626.webp" },
];

export function ShopByCategory() {
  return (
    <section aria-labelledby="by-category" className="bg-white px-4 py-14 sm:px-8 md:py-20">
      <h2 id="by-category" className="text-3xl font-bold tracking-tight md:text-5xl">
        Shop jewelry <span className="serif-italic">by category.</span>
      </h2>
      <p className="mt-3 text-sm text-muted md:text-lg">Browse our most popular jewelry categories</p>
      <ul className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-8">
        {categories.map((c) => (
          <li key={c.title}>
            <Link href={c.href} className="group block text-center">
              <span className="relative block aspect-[7/8] overflow-hidden bg-surface">
                <Image
                  src={c.photo}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 25vw, 50vw"

                  className="object-contain mix-blend-multiply transition duration-700 group-hover:scale-105"
                />
              </span>
              <span className="mt-4 block text-sm uppercase tracking-wide text-[#262626] underline-offset-8 group-hover:underline md:text-xl">
                {c.title}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
