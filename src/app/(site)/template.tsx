import { ScrollEffects } from "@/components/ScrollEffects";
import { ScrollProgress } from "@/components/ScrollProgress";

// A template remounts on every navigation, so the scroll effects re-run for each page.
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return (
    <>
      <noscript>
        <style>{"[data-reveal],[data-split],[data-stagger]>*,[data-hero-in]>*{opacity:1!important}"}</style>
      </noscript>
      <ScrollProgress />
      <ScrollEffects />
      {children}
    </>
  );
}
