
import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

const AUTH_PAGES = ["/sign-in", "/sign-up"];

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
  "/home",
  "/scan",
  "/result",
  "/products",
];

const DESKTOP_ONLY = [
  "/company",
  "/admin",
  "/retail",
  "/workspace",
  "/register-business",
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

  // =========================================
  // MOBILE EXPERIENCE
  // =========================================
  if (mobile) {
    // Mobile always starts with the mobile splash screen.
    if (pathname === "/") {
      return go("/start");
    }

    // Only mobile application routes are accessible.
    if (matches(pathname, MOBILE_ONLY)) {
      return NextResponse.next();
    }

    // Everything else is unavailable on mobile.
    // This includes login, registration, company,
    // retail, admin and desktop dashboards.
    return go("/start");
  }

  // =========================================
  // DESKTOP EXPERIENCE
  // =========================================

  // Never allow desktop users into mobile pages.
  if (matches(pathname, MOBILE_ONLY)) {
    return go("/");
  }

  // Redirect authenticated users away from login.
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

  // Desktop landing page and public desktop pages.
  if (
    pathname === "/" ||
    matches(pathname, PUBLIC_DESKTOP)
  ) {
    return NextResponse.next();
  }

  // All other desktop pages require authentication.
  if (!hasSession) {
    return NextResponse.redirect(
      new URL(
        `/sign-in?callbackURL=${encodeURIComponent(pathname)}`,
        request.url
      )
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)",
  ],
};