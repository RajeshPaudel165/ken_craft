// Client side. Lets the header re-read the cart cookie after a change.
const EVENT = "kc-cart";

export const cartChanged = () => window.dispatchEvent(new Event(EVENT));

export function subscribeCart(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  // Also on return to the tab: the session may have ended or changed in another one.
  window.addEventListener("focus", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("focus", onChange);
  };
}

// null when signed out, otherwise the number of cart lines.
export function readCartCount(): number | null {
  const match = document.cookie.match(/(?:^|; )kc_cart=(\d+)/);
  return match ? Number(match[1]) : null;
}
