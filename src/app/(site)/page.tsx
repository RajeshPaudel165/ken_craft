import { CatalogBooks } from "@/components/CatalogBooks";
import { CollectionTiles } from "@/components/CollectionTiles";
import { Hero } from "@/components/Hero";
import { HowItWorks, QualityBlock, TradeShow, WhyKencraft } from "@/components/InfoSections";
import { NewArrivals } from "@/components/NewArrivals";
import { PhotoMarquee } from "@/components/PhotoMarquee";
import { Preloader } from "@/components/Preloader";
import { ScrollShowcase } from "@/components/ScrollShowcase";
import { ShopByCategory } from "@/components/ShopByCategory";
import { SearchAndCategories } from "@/components/SearchAndCategories";
import { VelocityBand } from "@/components/VelocityBand";
import { showcaseSlides } from "@/lib/site";

export default function Home() {
  return (
    <>
      <Preloader />
      <Hero />
      <SearchAndCategories />
      <ShopByCategory />
      <CollectionTiles />
      <ScrollShowcase slides={showcaseSlides} />
      <NewArrivals />
      <section className="mx-auto max-w-6xl px-6 pt-24" aria-labelledby="catalog-title">
        <h2 id="catalog-title" className="mb-8 text-4xl font-bold tracking-tight">Explore our <span className="serif-italic">catalogs.</span></h2>
        <CatalogBooks />
      </section>
      <PhotoMarquee />
      <VelocityBand />
      <QualityBlock />
      <WhyKencraft />
      <HowItWorks />
      <TradeShow />
    </>
  );
}
