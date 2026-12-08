"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { introWait } from "@/lib/intro";

gsap.registerPlugin(ScrollTrigger);

// Glints placed over the stones, as % of the image.
const glints = [
  { left: "52%", top: "45%", size: 30 },
  { left: "33%", top: "64%", size: 22 },
  { left: "64%", top: "68%", size: 24 },
  { left: "27%", top: "46%", size: 16 },
] as const;

export function HeroRing() {
  const root = useRef<HTMLDivElement>(null);
  const mouse = useRef<HTMLDivElement>(null);
  const drift = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const sparkles = gsap.utils.toArray<HTMLElement>("[data-glint]", root.current);

      // Entrance: the ring rises out of the dark, sharpens, and settles.
      gsap.set(ring.current, { opacity: 0, scale: 0.78, y: 70, rotate: -9, filter: "blur(14px)" });
      gsap.set(glow.current, { opacity: 0, scale: 0.6 });
      gsap.set(sparkles, { opacity: 0, scale: 0 });

      // Wait for the first-visit curtain (if one is about to play) so the entrance is seen.
      const intro = gsap.timeline({ defaults: { ease: "expo.out" }, delay: introWait() });
      intro
        .to(glow.current, { opacity: 1, scale: 1, duration: 2.4 }, 0)
        .to(ring.current, { opacity: 1, scale: 1, y: 0, rotate: 0, filter: "blur(0px)", duration: 2 }, 0.15)
        .to(sparkles, { opacity: 1, scale: 1, duration: 0.6, ease: "back.out(3)", stagger: 0.18 }, 1.1);

      // Idle: soft glow pulse and twinkling glints.
      gsap.to(glow.current, { opacity: 0.7, scale: 1.08, duration: 3.4, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 2.4 + introWait() });
      sparkles.forEach((el, i) => {
        gsap.to(el, {
          scale: 0.35,
          opacity: 0.25,
          duration: 1.1 + i * 0.25,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
          delay: 2 + i * 0.4 + introWait(),
        });
      });

      // Scroll: the ring grows, drifts up and tilts as the hero leaves. Separate
      // wrapper from the entrance and the mouse so the transforms never fight.
      gsap.to(drift.current, {
        scale: 1.25,
        y: -60,
        rotate: 5,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top 75%", end: "bottom top", scrub: 0.6 },
      });

      // Mouse: the ring leans toward the cursor while the glow slides the other way.
      const mx = gsap.quickTo(mouse.current, "x", { duration: 0.9, ease: "power3" });
      const my = gsap.quickTo(mouse.current, "y", { duration: 0.9, ease: "power3" });
      const gx = gsap.quickTo(glow.current, "x", { duration: 1.1, ease: "power3" });
      const gy = gsap.quickTo(glow.current, "y", { duration: 1.1, ease: "power3" });
      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const px = e.clientX / window.innerWidth - 0.5;
        const py = e.clientY / window.innerHeight - 0.5;
        mx(px * 28);
        my(py * 18);
        gx(-px * 40);
        gy(-py * 24);
      };
      window.addEventListener("pointermove", onMove);
      return () => window.removeEventListener("pointermove", onMove);
    });

    // Reduced motion: show the ring, no movement.
    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(ring.current, { opacity: 1 });
      gsap.set("[data-glint]", { opacity: 0 });
    });

    return () => mm.revert();
  }, []);

  return (
    <div ref={root} className="relative mx-auto -mt-4 max-w-4xl sm:-mt-16 sm:px-6">
      <div
        ref={glow}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 top-1/4 h-3/4 rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.22),transparent)] blur-2xl sm:inset-x-10"
        style={{ opacity: 0 }}
      />
      <div ref={mouse} className="relative will-change-transform">
        <div ref={drift} className="relative will-change-transform">
          {/* On phones the photo is wider than the screen (the hero clips it) so the ring fills the width. */}
          <div
            ref={ring}
            className="relative left-1/2 w-[170%] -translate-x-1/2 will-change-transform sm:left-0 sm:w-full sm:translate-x-0"
            style={{ opacity: 0 }}
          >
            <Image
              src="/photos/ring-cutout.webp"
              alt="Sterling silver cluster ring set with cubic zirconia"
              width={1800}
              height={1200}
              priority
              sizes="(min-width: 1024px) 1024px, (min-width: 640px) 100vw, 170vw"
              className="h-auto w-full"
              style={{
                WebkitMaskImage: "radial-gradient(ellipse 62% 68% at 50% 52%, #000 55%, transparent 100%)",
                maskImage: "radial-gradient(ellipse 62% 68% at 50% 52%, #000 55%, transparent 100%)",
              }}
            />
            {glints.map((g, i) => (
              <svg
                key={i}
                data-glint
                aria-hidden="true"
                viewBox="-10 -10 20 20"
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: g.left, top: g.top, width: g.size, height: g.size, opacity: 0 }}
              >
                <path d="M0 -10 L2 -2 L10 0 L2 2 L0 10 L-2 2 L-10 0 L-2 -2 Z" fill="#fff" />
              </svg>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
