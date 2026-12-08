import { CustomCursor } from "@/components/CustomCursor";
import { PageCurtain } from "@/components/PageCurtain";
import { ScrollEffects } from "@/components/ScrollEffects";
import { ScrollProgress } from "@/components/ScrollProgress";

// A template remounts on every navigation, so the scroll effects re-run for each page
// and the curtain wipes in on client-side route changes.
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return (
    <>
      <noscript>
        <style>
          {"[data-reveal],[data-split],[data-chars],[data-stagger]>*,[data-hero-in]>*{opacity:1!important}[data-clip]{clip-path:none!important}[data-preloader]{display:none!important}"}
        </style>
      </noscript>
      <PageCurtain />
      <CustomCursor />
      <ScrollProgress />
      <ScrollEffects />
      {children}
    </>
  );
}
