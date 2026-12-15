
import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

// Company landing page after normal sign-up or sign-in.
const DESKTOP_HOME = "/company/dashboard";

const ONBOARDED_COOKIE = "verimark_onboarded";
const AUTH_PAGES = ["/sign-up", "/sign-in"];

const PUBLIC_DESKTOP = [
  ...AUTH_PAGES,
  "/forget-password",
  "/reset-password",
  "/admin",
  "/admin/sign-in",
  "/company/dashboard",
  "/company/apply",
  "/company/accept-invitation",
  "/retail/register",
];

// Pages that only exist for mobile users.
const MOBILE_ONLY = [
  "/",
  "/onboarding",
  "/scan",
  "/result",
  "/home",
  "/products",
];

// Pages that only exist for desktop users.
const DESKTOP_ONLY = ["/company", "/admin"];

function matches(pathname: string, list: string[]) {
  return list.some((path) =>
    path === "/"
      ? pathname === "/"
      : pathname === path || pathname.startsWith(path + "/")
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

  // This checks for a session cookie only.
  // Actual authentication and authorization are validated
  // by the relevant server pages and API routes.
  const hasSession = Boolean(getSessionCookie(request));

  const onboarded =
    request.cookies.get(ONBOARDED_COOKIE)?.value === "1";

  const go = (path: string) =>
    NextResponse.redirect(new URL(path, request.url));

  // ---------- MOBILE ----------
  if (mobile) {
    if (matches(pathname, DESKTOP_ONLY)) {
      return go("/");
    }

    if (pathname === "/onboarding" && onboarded) {
      return go("/scan");
    }

    return NextResponse.next();
  }

  // ---------- DESKTOP ----------

  const isAuthPage = AUTH_PAGES.includes(pathname);

  // Mobile pages are never shown on desktop.
  if (matches(pathname, MOBILE_ONLY)) {
    return go(hasSession ? DESKTOP_HOME : "/sign-up");
  }

  // Signed-in users visiting sign-in or sign-up:
  // Preserve valid internal callback URLs.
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

  // Signed-out users may access public pages.
  // Protected pages perform their own authentication checks.
  if (!hasSession && !PUBLIC_DESKTOP.includes(pathname)) {
    return go("/sign-up");
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
