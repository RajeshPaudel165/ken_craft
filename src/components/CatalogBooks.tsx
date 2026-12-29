import Image from "next/image";

const books = [
  { name: "Chains", cover: "/items/MCUBB300R.webp", path: "ChainsCatalog/ChainsCollection.html" },
  { name: "Larimar", cover: "/items/LA40165CZ.webp", path: "LarimarCatalog2024/LarimarCollection.html" },
  { name: "Blue Opal", cover: "/items/BO30210AQ.webp", path: "BlueOpalCatalog2024/BlueOpalCollection.html" },
  { name: "White Opal", cover: "/items/WO30072.webp", path: "WhiteOpalCatalog2024/WhiteOpalCollection.html" },
  { name: "Electroform", cover: "/items/EF10132.webp", path: "ElectroformCatalog2024/ElectroformCollection.html" },
  { name: "Bali Collection", cover: "/items/BL004.webp", path: "BaliCollection/BaliCollection.html" },
];

export function CatalogBooks() {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 md:gap-x-8">
      {books.map(({ name, cover, path }) => (
        <li key={path}>
          <a href={`https://kencraft.com/catalog/${path}`} target="_blank" rel="noopener noreferrer"
            className="group block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">
            <div className="rounded-xl bg-surface px-[14%] py-[10%]">
              <div className="relative flex aspect-[17/22] flex-col items-center justify-between overflow-hidden border-l-4 border-black/10 bg-white py-[9%] shadow-lg motion-safe:transition-transform motion-safe:group-hover:-translate-y-1">
                <span className="text-[8px] font-semibold tracking-[0.24em] md:text-xs">KENCRAFT</span>
                <div className="relative w-full flex-1"><Image src={cover} alt="" fill sizes="(min-width: 768px) 245px, 34vw" className="object-contain" /></div>
                <span className="serif-italic text-xs md:text-xl">{name}</span>
              </div>
            </div>
            <span className="mt-3 flex items-center justify-between font-semibold group-hover:text-accent md:text-lg">
              {name}<span aria-hidden="true">↗</span>
            </span>
            <span className="sr-only">Open catalog in a new tab</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
