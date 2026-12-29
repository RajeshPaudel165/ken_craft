import { NextResponse, type NextRequest } from "next/server";
import { isAdminHost } from "./lib/auth/host";
import { BUYER_COOKIE, BUYER_HOURS, SESSION_COOKIE, renewBuyer, verifyBuyer, verifySession } from "./lib/auth/session";
import { CART_COOKIE } from "./lib/buyer-cookie";

// Splits the two sites by address, then redirects signed-out staff early. Each admin
// page and action re-checks the session itself (lib/auth/guard.ts), so this is a
// convenience, not the protection.
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = request.headers.get("host");
  const adminPath = pathname === "/admin" || pathname.startsWith("/admin/");
  const notFound = () => NextResponse.rewrite(new URL("/_no-such-page", request.url));

  // Public address: the staff area does not exist here.
  if (!host || !isAdminHost(host)) return adminPath ? notFound() : customer(request);

  // Admin address: nothing but the staff area.
  if (pathname === "/") return NextResponse.redirect(new URL("/admin", `${request.nextUrl.protocol}//${host}`));
  if (!adminPath) return notFound();
  if (pathname === "/admin/sign-in" || pathname === "/admin/sign-up") return noIndex(NextResponse.next());

  const session = await verifySession(request.cookies.get(SESSION_COOKIE)?.value);
  if (session) return noIndex(NextResponse.next());

  const url = new URL("/admin/sign-in", `${request.nextUrl.protocol}//${host}`);
  if (pathname !== "/admin") url.searchParams.set("next", pathname);
  return NextResponse.redirect(url);
}

// Customer pages need a sign-in, and this keeps the session in step with what the header shows.
async function customer(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const token = request.cookies.get(BUYER_COOKIE)?.value;
  const marker = request.cookies.get(CART_COOKIE)?.value;
  // "ended" means a page found the account no longer usable, so the cookies are dropped.
  const ended = pathname === "/sign-in" && searchParams.has("ended");
  const session = ended ? null : await verifyBuyer(token);
  const to = (path: string) => NextResponse.redirect(new URL(path, request.url));
  let response: NextResponse;

  if (!session) {
    if (/^\/(catalog|cart|checkout|account)(\/|$)/.test(pathname)) {
      const query = new URLSearchParams({ next: pathname, ...(token ? { ended: "1" } : {}) });
      response = to(`/sign-in?${query}`);
    } else response = NextResponse.next();
    // Leftover cookies would make the header claim a session that is gone.
    if (request.method === "GET") {
      if (token) response.cookies.delete(BUYER_COOKIE);
      if (marker !== undefined) response.cookies.delete(CART_COOKIE);
    }
    return response;
  }

  // Signed in: no need for the sign-in forms, and product pages show the priced version.
  const product = pathname.match(/^\/products\/([^/]+)$/);
  if (request.method === "GET" && (pathname === "/sign-in" || pathname === "/sign-up")) response = to("/");
  else if (product) response = to(`/catalog/${product[1]}`);
  else response = NextResponse.next();

  // Only on page loads, so this can never undo a sign-out that is happening.
  if (request.method === "GET") {
    const renewed = await renewBuyer(session);
    if (renewed) {
      response.cookies.set(BUYER_COOKIE, renewed, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: BUYER_HOURS * 3600,
      });
    }
    if (renewed || marker === undefined) {
      response.cookies.set(CART_COOKIE, marker ?? "0", {
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: BUYER_HOURS * 3600,
      });
    }
  }
  return response;
}

function noIndex(response: NextResponse) {
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

// Every page request, skipping build assets and public image folders.
export const config = {
  matcher: ["/((?!_next/|favicon\\.ico|photos/|items/|shows/|local-sample/|media/).*)"],
};
