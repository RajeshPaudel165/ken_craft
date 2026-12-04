import { CollectionTiles } from "@/components/CollectionTiles";
import { Hero } from "@/components/Hero";
import { HowItWorks, QualityBlock, TradeShow, WhyKencraft } from "@/components/InfoSections";
import { NewArrivals } from "@/components/NewArrivals";
import { PhotoMarquee } from "@/components/PhotoMarquee";
import { ScrollShowcase } from "@/components/ScrollShowcase";
import { SearchAndCategories } from "@/components/SearchAndCategories";
import { showcaseSlides } from "@/lib/site";

export default function Home() {
  return (
    <>
      <Hero />
      <SearchAndCategories />
      <CollectionTiles />
      <ScrollShowcase slides={showcaseSlides} />
      <NewArrivals />
      <PhotoMarquee />
      <QualityBlock />
      <WhyKencraft />
      <HowItWorks />
      <TradeShow />
    </>
  );
}
