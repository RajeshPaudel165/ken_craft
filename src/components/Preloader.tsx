"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { INTRO_KEY } from "@/lib/intro";

gsap.registerPlugin(ScrollTrigger);

const WORD = "KENCRAFT";

// Branded curtain for the first visit of a session. Letters rise in, a line draws,
// then the curtain lifts to reveal the hero (which waits for it, see lib/intro.ts).
// Rendered on the server so the page never flashes before it; globals.css hides it
// after a few seconds if scripts fail, and this component hides it right away on
// repeat visits and under reduced motion.
export function Preloader() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;

    let seen = false;
    try {
      seen = !!sessionStorage.getItem(INTRO_KEY);
    } catch {
      seen = true;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (seen || reduced) {
      el.style.display = "none";
      return;
    }

    const html = document.documentElement;
    html.style.overflow = "hidden";
    const letters = el.querySelectorAll("[data-letter]");
    const line = el.querySelector("[data-line]");
    const content = el.querySelector("[data-content]");

    const tl = gsap.timeline({
      onComplete: () => {
        el.style.display = "none";
        html.style.overflow = "";
        // Scrolling was locked while the curtain played; re-measure pins and triggers.
        ScrollTrigger.refresh();
        try {
          sessionStorage.setItem(INTRO_KEY, "1");
        } catch {
          /* private mode: the intro just plays again next time */
        }
      },
    });
    tl.fromTo(letters, { yPercent: 120, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.9, ease: "expo.out", stagger: 0.06 })
      .fromTo(line, { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: "expo.inOut" }, "-=0.35")
      .to(content, { opacity: 0, y: -16, duration: 0.35, ease: "power2.in" }, "+=0.12")
      .to(el, { yPercent: -100, duration: 0.95, ease: "expo.inOut" }, "-=0.1");

    return () => {
      tl.kill();
      html.style.overflow = "";
    };
  }, []);

  return (
    <div
      ref={root}
      data-preloader
      aria-hidden="true"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black text-white"
    >
      <div data-content className="text-center">
        <p className="flex justify-center overflow-hidden text-4xl font-bold tracking-[0.35em] sm:text-6xl">
          {[...WORD].map((c, i) => (
            <span key={i} data-letter className="inline-block">
              {c}
            </span>
          ))}
        </p>
        <span data-line className="mx-auto mt-6 block h-px w-40 origin-left bg-white/70" />
        <p className="serif-italic mt-5 text-sm text-white/60">sterling silver, made to sell.</p>
      </div>
    </div>
  );
}
