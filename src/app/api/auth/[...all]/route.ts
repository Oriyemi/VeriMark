import { NextResponse } from "next/server";

// Clears a session cookie that no longer matches a real session, then sends
// the user to sign in. Without this, the proxy sees the stale cookie, thinks
// the user is signed in and bounces them back to the dashboard in a loop.
export function GET(request: Request) {
  const res = NextResponse.redirect(new URL("/sign-in", request.url));
  res.cookies.delete("better-auth.session_token");
  res.cookies.delete("__Secure-better-auth.session_token");
  return res;
}
