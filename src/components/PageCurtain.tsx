"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import gsap from "gsap";

// useLayoutEffect on the client so the curtain is in place before the new page paints.
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

// The first mount is the initial page load (the Preloader handles that). Every later
// mount is a client-side navigation, which wipes a black curtain up off the new page.
let firstMount = true;

export function PageCurtain() {
  const el = useRef<HTMLDivElement>(null);

  useIsoLayoutEffect(() => {
    if (firstMount) {
      firstMount = false;
      return;
    }
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.set(el.current, { display: "block", yPercent: 0 });
      gsap.to(el.current, {
        yPercent: -100,
        duration: 0.85,
        delay: 0.05,
        ease: "expo.inOut",
        onComplete: () => {
          gsap.set(el.current, { display: "none" });
        },
      });
    });
    return () => mm.revert();
  }, []);

  return <div ref={el} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90] bg-black" style={{ display: "none" }} />;
}
