
import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

const DESKTOP_HOME = "/company/dashboard";
const ONBOARDED_COOKIE = "verimark_onboarded";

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
  return list.some((path) =>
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

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const mobile = isMobile(request);

  const hasSession = Boolean(getSessionCookie(request));

  const onboarded =
    request.cookies.get(ONBOARDED_COOKIE)?.value === "1";

  const go = (path: string) =>
    NextResponse.redirect(new URL(path, request.url));

  // MOBILE
  if (mobile) {
    if (matches(pathname, DESKTOP_ONLY)) {
      return go("/");
    }

    // Show the mobile splash screen at the root URL.
    if (pathname === "/") {
      return NextResponse.rewrite(
        new URL("/start", request.url)
      );
    }

    if (pathname === "/onboarding" && onboarded) {
      return go("/scan");
    }

    return NextResponse.next();
  }

  // DESKTOP
  if (matches(pathname, MOBILE_ONLY)) {
    return go("/");
  }

  const isAuthPage = AUTH_PAGES.includes(pathname);

  if (isAuthPage && hasSession) {
    const callbackURL =
      request.nextUrl.searchParams.get("callbackURL");

    if (
      callbackURL &&
      callbackURL.startsWith("/") &&
      !callbackURL.startsWith("//") &&
      !callbackURL.includes("\\")
    ) {
      const destination = new URL(callbackURL, request.url);

      if (destination.origin === request.nextUrl.origin) {
        return NextResponse.redirect(destination);
      }
    }

    return go(DESKTOP_HOME);
  }

  if (
    pathname === "/" ||
    matches(pathname, PUBLIC_DESKTOP)
  ) {
    return NextResponse.next();
  }

  if (!hasSession) {
    return go("/sign-in");
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)",
  ],
};
