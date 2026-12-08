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
      <PhotoMarquee />
      <VelocityBand />
      <QualityBlock />
      <WhyKencraft />
      <HowItWorks />
      <TradeShow />
    </>
  );
}
