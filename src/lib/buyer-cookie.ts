// A readable cookie that tells the header "signed in, N lines in the cart", so public
// pages can stay prebuilt. It grants nothing: access is decided by the signed cookie.
import type { cookies } from "next/headers";
import { BUYER_HOURS } from "./auth/session";

export const CART_COOKIE = "kc_cart";

export function setCartCookie(jar: Awaited<ReturnType<typeof cookies>>, lines: number) {
  jar.set(CART_COOKIE, String(lines), {
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: BUYER_HOURS * 3600,
  });
}
