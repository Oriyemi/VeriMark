import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

// Desktop landing page after sign-up or sign-in
const DESKTOP_HOME = "/dashboard";

const ONBOARDED_COOKIE = "verimark_onboarded";
const AUTH_PAGES = ["/sign-up", "/sign-in"];

// Pages a signed-out desktop user is allowed to open. The reset pages must be
// here, or the link in the password-reset email is redirected to /sign-up.
// Use the real path of your reset-password page.
const PUBLIC_DESKTOP = [
  ...AUTH_PAGES,
  "/forget-password",
  "/reset-password",
  "/admin/sign-in",
];

// Pages that only exist for mobile users
const MOBILE_ONLY = ["/", "/onboarding", "/scan", "/result", "/home", "/products"];
// Pages that only exist for desktop users
const DESKTOP_ONLY = ["/dashboard"];

function matches(pathname: string, list: string[]) {
  return list.some((p) =>
    p === "/" ? pathname === "/" : pathname === p || pathname.startsWith(p + "/")
  );
}

function isMobile(request: NextRequest) {
  const hint = request.headers.get("sec-ch-ua-mobile");
  if (hint === "?1") return true;
  if (hint === "?0") return false;

  const ua = request.headers.get("user-agent") ?? "";
  return /Android|iPhone|iPod|Mobile|Opera Mini|IEMobile/i.test(ua);
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const mobile = isMobile(request);
  // Only checks that a session cookie exists. The dashboard layout validates
  // the session for real.
  const hasSession = Boolean(getSessionCookie(request));
  const onboarded = request.cookies.get(ONBOARDED_COOKIE)?.value === "1";

  const go = (path: string) =>
    NextResponse.redirect(new URL(path, request.url));

  // ---------- MOBILE: splash -> onboarding -> scan ----------
  if (mobile) {
    if (matches(pathname, DESKTOP_ONLY)) return go("/");
    if (pathname === "/onboarding" && onboarded) return go("/scan");
    return NextResponse.next();
  }

  // ---------- DESKTOP: sign-up first -> dashboard ----------
  const isAuthPage = AUTH_PAGES.includes(pathname);

  // Mobile pages are never shown on desktop
  if (matches(pathname, MOBILE_ONLY)) {
    return go(hasSession ? DESKTOP_HOME : "/sign-up");
  }
  // Signed-in users don't need the auth pages
  if (isAuthPage && hasSession) return go(DESKTOP_HOME);
  // Signed-out users can only see the public auth pages
  if (!hasSession && !PUBLIC_DESKTOP.includes(pathname)) return go("/sign-up");

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};