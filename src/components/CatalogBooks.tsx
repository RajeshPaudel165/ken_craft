import Image from "next/image";
import chains from "../../Catalog Images/Chains_Cover.jpg";
import larimar from "../../Catalog Images/Larimar_Cover.jpg";
import blueOpal from "../../Catalog Images/BO_Cover.jpg";
import whiteOpal from "../../Catalog Images/WO_Cover.jpg";
import electroform from "../../Catalog Images/Electroform_Cover.jpg";
import bali from "../../Catalog Images/Bali_Cover.jpg";

const books = [
  { name: "Chains", cover: chains, path: "ChainsCatalog/ChainsCollection.html" },
  { name: "Larimar", cover: larimar, path: "LarimarCatalog2024/LarimarCollection.html" },
  { name: "Blue Opal", cover: blueOpal, path: "BlueOpalCatalog2024/BlueOpalCollection.html" },
  { name: "White Opal", cover: whiteOpal, path: "WhiteOpalCatalog2024/WhiteOpalCollection.html" },
  { name: "Electroform", cover: electroform, path: "ElectroformCatalog2024/ElectroformCollection.html" },
  { name: "Bali Collection", cover: bali, path: "BaliCollection/BaliCollection.html" },
];

export function CatalogBooks() {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 md:gap-x-8">
      {books.map(({ name, cover, path }) => (
        <li key={path}>
          <a href={`https://kencraft.com/catalog/${path}`} target="_blank" rel="noopener noreferrer"
            className="group block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">
            <div className="rounded-xl bg-surface px-[14%] py-[10%]">
              <Image src={cover} alt="" sizes="(min-width: 1152px) 252px, (min-width: 768px) 23vw, 34vw"
                className="h-auto w-full shadow-[4px_7px_14px_#0002,1px_2px_3px_#0002] motion-safe:transition-transform motion-safe:group-hover:-translate-y-1" />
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
