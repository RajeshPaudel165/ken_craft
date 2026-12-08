"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const words = ["925 STERLING", "SINCE 1984", "CZ", "LARIMAR", "OPAL", "CHAINS"] as const;

// A huge line of outlined text that always drifts, speeds up and leans with scroll
// velocity, and reverses when you scroll back up. Decorative, so hidden from assistive tech.
export function VelocityBand() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const drift = gsap.to(track.current, { xPercent: -50, ease: "none", duration: 40, repeat: -1 });
      const skew = gsap.quickTo(track.current, "skewX", { duration: 0.4, ease: "power3" });

      const st = ScrollTrigger.create({
        trigger: root.current,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          const v = self.getVelocity();
          const dir = self.direction;
          gsap.to(drift, { timeScale: dir * (1 + Math.min(Math.abs(v) / 250, 8)), duration: 0.2, overwrite: true });
          gsap.to(drift, { timeScale: dir, duration: 1, delay: 0.2 });
          skew(gsap.utils.clamp(-10, 10, -v / 180));
        },
      });
      return () => {
        st.kill();
        drift.kill();
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} aria-hidden="true" className="overflow-hidden py-14">
      <div ref={track} className="flex w-max items-center whitespace-nowrap will-change-transform">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center gap-10 pr-10 text-[13vw] font-black leading-none tracking-tighter md:text-[8.5vw]">
            {words.map((w, i) => (
              <span key={w} className="flex items-center gap-10">
                <span className={i % 2 ? "text-foreground" : "text-transparent [-webkit-text-stroke:1.5px_var(--foreground)]"}>{w}</span>
                <span className="text-accent text-[0.5em]">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
