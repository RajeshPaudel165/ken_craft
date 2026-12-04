"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export type ShowcaseSlide = {
  photo: string;
  alt: string;
  position: string;
  kind: string;
  title: string;
  body: string;
  href: string;
  bg: string;
  tone: "light" | "dark";
};

// A pinned stage: scrolling steps through the photos. Each one rises in out of a
// blur like the hero ring, holds, then lifts away as the next arrives. The
// background color follows the photo. Under reduced motion the CSS in globals.css
// un-pins it into a plain stacked list.
export function ScrollShowcase({ slides }: { slides: readonly ShowcaseSlide[] }) {
  const stage = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = stage.current;
    if (!root) return;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const els = gsap.utils.toArray<HTMLElement>("[data-slide]", root);
      const dots = gsap.utils.toArray<HTMLElement>("[data-dot]", root);
      const n = els.length;

      const parts = (el: HTMLElement) => ({
        frame: el.querySelector<HTMLElement>("[data-frame]"),
        img: el.querySelector<HTMLElement>("[data-img]"),
        copy: el.querySelectorAll<HTMLElement>("[data-copy] > *"),
      });

      // Everything starts hidden except the first slide.
      els.forEach((el, i) => {
        const { frame, copy } = parts(el);
        gsap.set(el, { autoAlpha: i === 0 ? 1 : 0 });
        if (i > 0) {
          gsap.set(frame, { opacity: 0, scale: 0.8, y: 90, rotate: -4, filter: "blur(14px)" });
          gsap.set(copy, { opacity: 0, y: 40 });
        }
      });
      gsap.set(root, { backgroundColor: slides[0].bg });

      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: () => `+=${n * 85}%`,
          pin: true,
          scrub: 0.7,
          anticipatePin: 1,
          onUpdate: (self) => {
            const active = Math.min(n - 1, Math.round(self.progress * (n - 1)));
            dots.forEach((d, i) => d.toggleAttribute("data-active", i === active));
          },
        },
      });

      els.forEach((el, i) => {
        const { frame, img, copy } = parts(el);
        const enterAt = i - 0.4;

        if (i > 0) {
          tl.set(el, { autoAlpha: 1 }, enterAt);
          tl.to(root, { backgroundColor: slides[i].bg, duration: 0.4, ease: "none" }, enterAt);
          tl.to(frame, { opacity: 1, scale: 1, y: 0, rotate: 0, filter: "blur(0px)", duration: 0.5 }, enterAt);
          tl.to(copy, { opacity: 1, y: 0, duration: 0.45, stagger: 0.06 }, enterAt + 0.08);
        }

        // The photo inside slowly settles while its slide is on screen.
        tl.fromTo(img, { scale: 1.18 }, { scale: 1, duration: 1, ease: "none" }, Math.max(0, enterAt));

        if (i < n - 1) {
          const exitAt = i + 0.62;
          tl.to(frame, { opacity: 0, scale: 1.12, y: -70, filter: "blur(10px)", duration: 0.38, ease: "power2.in" }, exitAt);
          tl.to(copy, { opacity: 0, y: -30, duration: 0.3, ease: "power2.in" }, exitAt);
          tl.set(el, { autoAlpha: 0 }, i + 1);
        }
      });

      // Pad the end so the last slide holds before the page unpins.
      tl.to({}, { duration: 0.4 });

      // The pin adds scroll height; make triggers created before it (the reveals
      // lower on the page) recalculate their positions.
      const refresh = requestAnimationFrame(() => {
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
      });
      return () => cancelAnimationFrame(refresh);
    });

    return () => mm.revert();
  }, [slides]);

  return (
    <section
      ref={stage}
      aria-label="Featured jewelry"
      className="showcase-stage relative h-svh overflow-hidden"
      style={{ backgroundColor: slides[0].bg }}
    >
      {slides.map((s, i) => (
        <div
          key={s.photo}
          data-slide
          className="showcase-slide absolute inset-0 grid items-center gap-6 px-6 pb-10 pt-28 md:grid-cols-2 md:gap-12 md:px-16"
          style={{ color: s.tone === "dark" ? "#fff" : "#1d1d1f" }}
        >
          <div data-copy className="order-2 mx-auto max-w-md md:order-1 md:mx-0 md:w-[28rem] md:max-w-none md:justify-self-end md:text-left">
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] opacity-60">{s.kind}</p>
            <h2 className="mt-3 text-4xl font-bold tracking-tight md:text-6xl">{s.title}</h2>
            <p className="mt-4 text-sm opacity-70 md:text-base">{s.body}</p>
            <Link
              href={s.href}
              className={`mt-6 inline-block rounded-full px-5 py-2.5 text-sm font-medium ${
                s.tone === "dark" ? "bg-white text-black" : "bg-black text-white"
              }`}
            >
              Explore {s.kind.toLowerCase()} ›
            </Link>
          </div>
          <div className="order-1 flex justify-center md:order-2 md:justify-self-start">
            <div
              data-frame
              className="relative aspect-[4/5] w-[min(62vw,22rem)] overflow-hidden rounded-[2rem] shadow-2xl md:w-[min(34vw,30rem)]"
            >
              <Image
                data-img
                src={s.photo}
                alt={s.alt}
                fill
                sizes="(min-width: 768px) 34vw, 62vw"
                style={{ objectPosition: s.position }}
                className="object-cover"
                priority={i === 0}
              />
            </div>
          </div>
        </div>
      ))}

      <ol aria-hidden="true" className="absolute right-5 top-1/2 hidden -translate-y-1/2 flex-col gap-2 md:flex">
        {slides.map((s) => (
          <li
            key={s.photo}
            data-dot
            className="h-6 w-1 rounded-full bg-current opacity-20 transition data-[active]:h-10 data-[active]:opacity-80"
            style={{ color: "#808080" }}
          />
        ))}
      </ol>
    </section>
  );
}
