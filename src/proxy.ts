
import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

const AUTH_PAGES = ["/sign-up", "/sign-in"];

const PUBLIC_DESKTOP = [
  ...AUTH_PAGES,
  "/forget-password",
  "/reset-password",
  "/admin/sign-in",
  "/company/apply",
  "/company/accept-invitation",
  "/retail/register",
];

const MOBILE_ONLY = [
  "/start",
  "/onboarding",
  "/scan",
  "/result",
  "/home",
  "/products",
];

const DESKTOP_ONLY = [
  "/company",
  "/admin",
  "/retail",
];

function matches(pathname: string, list: string[]) {
  return list.some(
    (path) =>
      pathname === path || pathname.startsWith(path + "/")
  );
}

function isMobile(request: NextRequest) {
  const hint = request.headers.get("sec-ch-ua-mobile");

  if (hint === "?1") return true;
  if (hint === "?0") return false;

  const userAgent = request.headers.get("user-agent") ?? "";

  return /Android|iPhone|iPod|Mobile|Opera Mini|IEMobile/i.test(
    userAgent
  );
}

function isSafeInternalPath(path: string | null) {
  return Boolean(
    path &&
      path.startsWith("/") &&
      !path.startsWith("//") &&
      !path.includes("\\")
  );
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const mobile = isMobile(request);
  const hasSession = Boolean(getSessionCookie(request));

  const go = (path: string) =>
    NextResponse.redirect(new URL(path, request.url));

  // Send authenticated users away from sign-in and sign-up.
  if (AUTH_PAGES.includes(pathname) && hasSession) {
    const callbackURL =
      request.nextUrl.searchParams.get("callbackURL");

    if (isSafeInternalPath(callbackURL)) {
      const destination = new URL(callbackURL!, request.url);

      if (destination.origin === request.nextUrl.origin) {
        return NextResponse.redirect(destination);
      }
    }

    return go("/post-auth");
  }

  // MOBILE
  if (mobile) {
    // Keep company, retail and admin dashboards desktop-only.
    if (matches(pathname, DESKTOP_ONLY)) {
      return go("/");
    }

    // Keep mobile-only routes unavailable on desktop.
    return NextResponse.next();
  }

  // DESKTOP
  if (matches(pathname, MOBILE_ONLY)) {
    return go("/");
  }

  // Public pages remain accessible without signing in.
  if (
    pathname === "/" ||
    matches(pathname, PUBLIC_DESKTOP)
  ) {
    return NextResponse.next();
  }

  // Protect all other desktop routes.
  if (!hasSession) {
    return go(
      `/sign-in?callbackURL=${encodeURIComponent(pathname)}`
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)",
  ],
};
