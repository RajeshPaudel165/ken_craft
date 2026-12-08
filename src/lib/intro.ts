// The first-visit intro curtain (Preloader) plays once per browser session, on the home page only.
// Hero animations wait for it so they play as the curtain lifts, not underneath it.
export const INTRO_KEY = "kc-intro-seen";

/** Seconds the hero should wait before animating in. 0 when no intro is about to play. */
export function introWait(): number {
  if (typeof document === "undefined") return 0;
  if (!document.querySelector("[data-preloader]")) return 0;
  try {
    if (sessionStorage.getItem(INTRO_KEY)) return 0;
  } catch {
    return 0;
  }
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return 0;
  return 1.7;
}
