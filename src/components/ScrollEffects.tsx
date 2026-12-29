"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { introWait } from "@/lib/intro";

gsap.registerPlugin(ScrollTrigger);

// Page-wide motion, driven by data attributes so section components stay server-rendered:
//   data-hero-in   children rise in one after another on load
//   data-reveal    fades up when scrolled into view
//   data-stagger   children rise in with a stagger when the group scrolls into view
//   data-split     headline whose words rise out of a mask when scrolled into view
//   data-chars     like data-split but letter by letter (big wordmarks)
//   data-clip      image box that wipes open (clip-path) with a slow zoom settle
//   data-parallax  image drifts slower than the page
//   data-spin      rotates as it scrolls past
//   data-float     bobs gently forever
//   data-magnetic  gently follows the pointer while hovered
//   data-tilt      tilts in 3D toward the pointer while hovered
// Starting states are set in globals.css (motion-safe only), so nothing flashes before this runs.
// Mounted from each route group's template.tsx. A template does not remount for every
// navigation (catalog to product, say) and some content streams in late, so the page is
// also watched and anything new gets its effect. Missing that leaves it invisible.
// Also runs Lenis smooth scrolling, wired into ScrollTrigger.

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function ScrollEffects() {
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", (context) => {
      // Each element gets each effect once. Content still hidden while streaming waits.
      const seen = new Map<string, WeakSet<Element>>();
      let added = 0;
      const all = <T extends HTMLElement>(selector: string) => {
        const done = seen.get(selector) ?? new WeakSet<Element>();
        seen.set(selector, done);
        const fresh = gsap.utils.toArray<T>(selector).filter((el) => !done.has(el) && !el.closest("[hidden]"));
        fresh.forEach((el) => done.add(el));
        added += fresh.length;
        return fresh;
      };
      const undo: Array<() => void> = [];
      const wait = introWait();

      // Smooth, inertial scrolling for mouse wheels; touch keeps native scrolling.
      const lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      });
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      undo.push(() => {
        gsap.ticker.remove(tick);
        lenis.destroy();
      });

      const apply = () => {
        all("[data-hero-in]").forEach((group) => {
          gsap.fromTo(
            group.children,
            { opacity: 0, y: 36, filter: "blur(8px)" },
            { opacity: 1, y: 0, filter: "blur(0px)", duration: 1.1, ease: "expo.out", stagger: 0.12, delay: 0.1 + wait },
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
              stagger: Math.min(0.09, 0.65 / group.children.length),
              scrollTrigger: { trigger: group, start: "top 86%", once: true },
            },
          );
        });

        // Wipe open from the bottom while the photo inside settles from a zoom.
        all("[data-clip]").forEach((el) => {
          const img = el.querySelector("img");
          const trigger = { trigger: el, start: "top 90%", once: true } as const;
          gsap.fromTo(
            el,
            { clipPath: "inset(100% 0% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "expo.out", scrollTrigger: trigger },
          );
          if (img) {
            gsap.fromTo(img, { scale: 1.35 }, { scale: 1, duration: 1.8, ease: "expo.out", scrollTrigger: trigger });
          }
        });

        // Headlines: each word (or letter) rises out of its own mask. Original markup is restored on cleanup.
        const splitText = (el: HTMLElement, by: "word" | "char", stagger: number, start: string) => {
          const original = el.innerHTML;
          const text = el.textContent ?? "";
          const pieces = by === "word" ? text.split(" ") : [...text];
          const mask = "display:inline-block;overflow:hidden;vertical-align:bottom;padding-bottom:0.14em;margin-bottom:-0.14em;line-height:1";
          el.setAttribute("aria-label", text);
          el.innerHTML = pieces
            .map((p) => `<span aria-hidden="true" style="${mask}"><span data-w style="display:inline-block">${escapeHtml(p)}</span></span>`)
            .join(by === "word" ? " " : "");
          el.style.opacity = "1";
          gsap.fromTo(
            el.querySelectorAll("[data-w]"),
            { yPercent: 115 },
            {
              yPercent: 0,
              duration: by === "word" ? 1.1 : 1.3,
              ease: "expo.out",
              stagger,
              scrollTrigger: { trigger: el, start, once: true },
            },
          );
          undo.push(() => {
            el.innerHTML = original;
            el.removeAttribute("aria-label");
            el.style.opacity = "";
          });
        };
        all("[data-split]").forEach((el) => splitText(el, "word", 0.07, "top 88%"));
        all("[data-chars]").forEach((el) => splitText(el, "char", 0.05, "top 96%"));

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
      };
      apply();

      let frame = 0;
      const watcher = new MutationObserver(() => {
        frame ||= requestAnimationFrame(() => {
          frame = 0;
          added = 0;
          context.add(apply); // so these are reverted with the rest
          if (added) ScrollTrigger.refresh();
        });
      });
      watcher.observe(document.body, { childList: true, subtree: true });
      undo.push(() => {
        watcher.disconnect();
        cancelAnimationFrame(frame);
      });

      return () => undo.forEach((fn) => fn());
    });

    return () => mm.revert();
  }, []);

  return null;
}
