"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

const INTERACTIVE = "a, button, input, select, textarea, summary, [data-tilt]";

// A small dot plus a trailing ring that swells over anything clickable. Mouse only:
// touch devices and reduced-motion users never see it. The native cursor stays visible.
export function CustomCursor() {
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const targets = [ring.current, dot.current];
      gsap.set(targets, { xPercent: -50, yPercent: -50, opacity: 0 });

      const rx = gsap.quickTo(ring.current, "x", { duration: 0.5, ease: "power3" });
      const ry = gsap.quickTo(ring.current, "y", { duration: 0.5, ease: "power3" });
      const dx = gsap.quickTo(dot.current, "x", { duration: 0.1, ease: "power2" });
      const dy = gsap.quickTo(dot.current, "y", { duration: 0.1, ease: "power2" });

      let visible = false;
      const show = (on: boolean) => {
        if (visible === on) return;
        visible = on;
        gsap.to(targets, { opacity: on ? 1 : 0, duration: 0.3, overwrite: "auto" });
      };

      const move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        show(true);
        rx(e.clientX);
        ry(e.clientY);
        dx(e.clientX);
        dy(e.clientY);
      };
      const over = (e: PointerEvent) => {
        const hot = (e.target as HTMLElement | null)?.closest(INTERACTIVE);
        gsap.to(ring.current, { scale: hot ? 1.9 : 1, backgroundColor: hot ? "rgba(255,255,255,1)" : "rgba(255,255,255,0)", duration: 0.3 });
        gsap.to(dot.current, { scale: hot ? 0 : 1, duration: 0.2 });
      };
      const leave = () => show(false);

      window.addEventListener("pointermove", move);
      window.addEventListener("pointerover", over);
      document.documentElement.addEventListener("mouseleave", leave);
      return () => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerover", over);
        document.documentElement.removeEventListener("mouseleave", leave);
      };
    });
    return () => mm.revert();
  }, []);

  // mix-blend-mode: difference keeps it visible on both dark and light backgrounds.
  const base = "pointer-events-none fixed left-0 top-0 z-[95] mix-blend-difference";
  return (
    <>
      <div ref={ring} aria-hidden="true" className={`${base} size-9 rounded-full border border-white`} style={{ opacity: 0 }} />
      <div ref={dot} aria-hidden="true" className={`${base} size-1.5 rounded-full bg-white`} style={{ opacity: 0 }} />
    </>
  );
}
