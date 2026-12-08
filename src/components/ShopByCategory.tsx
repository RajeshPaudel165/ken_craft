import Image from "next/image";
import Link from "next/link";

const categories = [
  { title: "Women's jewelry", href: "/departments/ladies", photo: "/photos/bracelet-hearts-white.jpg", position: "50% 50%", alt: "Silver bracelet with hearts and pink stones" },
  { title: "Men's jewelry", href: "/departments/men", photo: "/photos/ring-cluster-dark.jpg", position: "60% 50%", alt: "Heavy silver cluster ring on a dark surface" },
  { title: "Chain jewelry", href: "/departments/chain", photo: "/photos/chain-links-grey.jpg", position: "50% 20%", alt: "Heavy silver link chain on a grey background" },
  { title: "Stone jewelry", href: "/silver/rings-stone", photo: "/photos/ring-sapphire-white.jpg", position: "60% 50%", alt: "Silver halo ring with a blue stone" },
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
                  alt={c.alt}
                  fill
                  sizes="(min-width: 1024px) 25vw, 50vw"
                  style={{ objectPosition: c.position }}
                  className="object-cover transition duration-700 group-hover:scale-105"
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
