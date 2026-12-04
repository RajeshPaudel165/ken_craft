"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Page-wide motion, driven by data attributes so section components stay server-rendered:
//   data-hero-in   children rise in one after another on load
//   data-reveal    fades up when scrolled into view
//   data-stagger   children rise in with a stagger when the group scrolls into view
//   data-split     headline whose words rise out of a mask when scrolled into view
//   data-parallax  image drifts slower than the page
//   data-spin      rotates as it scrolls past
//   data-float     bobs gently forever
//   data-magnetic  gently follows the pointer while hovered
//   data-tilt      tilts in 3D toward the pointer while hovered
// Starting opacity is set in globals.css (motion-safe only), so nothing flashes before this runs.
// Mounted from each route group's template.tsx so it re-runs on every navigation.
export function ScrollEffects() {
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const all = <T extends HTMLElement>(selector: string) => gsap.utils.toArray<T>(selector);
      const undo: Array<() => void> = [];

      all("[data-hero-in]").forEach((group) => {
        gsap.fromTo(
          group.children,
          { opacity: 0, y: 36, filter: "blur(8px)" },
          { opacity: 1, y: 0, filter: "blur(0px)", duration: 1.1, ease: "expo.out", stagger: 0.12, delay: 0.1 },
        );
      });

      all("[data-reveal]").forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 48 },
          {
            opacity: 1,
            y: 0,
            duration: 1.1,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          },
        );
      });

      all("[data-stagger]").forEach((group) => {
        gsap.fromTo(
          group.children,
          { opacity: 0, y: 64, scale: 0.94 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.95,
            ease: "power3.out",
            stagger: 0.09,
            scrollTrigger: { trigger: group, start: "top 86%", once: true },
          },
        );
      });

      // Headlines: each word rises out of its own mask. Original markup is restored on cleanup.
      all("[data-split]").forEach((el) => {
        const original = el.innerHTML;
        const text = el.textContent ?? "";
        const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        el.setAttribute("aria-label", text);
        el.innerHTML = text
          .split(" ")
          .map(
            (w) =>
              `<span aria-hidden="true" style="display:inline-block;overflow:hidden;vertical-align:bottom;padding-bottom:0.14em;margin-bottom:-0.14em"><span data-w style="display:inline-block">${escape(w)}</span></span>`,
          )
          .join(" ");
        el.style.opacity = "1";
        gsap.fromTo(
          el.querySelectorAll("[data-w]"),
          { yPercent: 115 },
          {
            yPercent: 0,
            duration: 1.1,
            ease: "expo.out",
            stagger: 0.07,
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          },
        );
        undo.push(() => {
          el.innerHTML = original;
          el.removeAttribute("aria-label");
          el.style.opacity = "";
        });
      });

      all("[data-parallax]").forEach((img) => {
        gsap.fromTo(
          img,
          { yPercent: -7 },
          {
            yPercent: 7,
            ease: "none",
            scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });

      all("[data-spin]").forEach((el) => {
        gsap.fromTo(
          el,
          { rotate: -40, scale: 0.85 },
          {
            rotate: 40,
            scale: 1.08,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.5 },
          },
        );
      });

      all("[data-float]").forEach((el, i) => {
        gsap.to(el, { y: -14, duration: 2.2 + i * 0.4, ease: "sine.inOut", yoyo: true, repeat: -1 });
      });

      // Pointer effects only for a real mouse; touch and pen skip them.
      all("[data-magnetic]").forEach((el) => {
        const xTo = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3" });
        const yTo = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3" });
        const move = (e: PointerEvent) => {
          if (e.pointerType !== "mouse") return;
          const r = el.getBoundingClientRect();
          xTo((e.clientX - (r.left + r.width / 2)) * 0.28);
          yTo((e.clientY - (r.top + r.height / 2)) * 0.38);
        };
        const leave = () => {
          xTo(0);
          yTo(0);
        };
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        undo.push(() => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
        });
      });

      all("[data-tilt]").forEach((el) => {
        gsap.set(el, { transformPerspective: 900 });
        const rx = gsap.quickTo(el, "rotationX", { duration: 0.45, ease: "power2" });
        const ry = gsap.quickTo(el, "rotationY", { duration: 0.45, ease: "power2" });
        const move = (e: PointerEvent) => {
          if (e.pointerType !== "mouse") return;
          const r = el.getBoundingClientRect();
          ry(((e.clientX - r.left) / r.width - 0.5) * 9);
          rx(-((e.clientY - r.top) / r.height - 0.5) * 9);
        };
        const leave = () => {
          rx(0);
          ry(0);
        };
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        undo.push(() => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
        });
      });

      return () => undo.forEach((fn) => fn());
    });

    return () => mm.revert();
  }, []);

  return null;
}
