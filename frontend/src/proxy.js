import { NextResponse } from "next/server";

// Next.js runs this before showing any page listed in "matcher" below.
// It sends visitors without a login cookie straight to the login page.
//
// This is only for convenience. It can't tell whether the cookie is real,
// so the actual security check always happens in Express (requireAuth).
export function proxy(request) {
  // Same name as in backend/src/lib/sessionCookie.js
  if (!request.cookies.has("knowbase_session")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/documents/:path*", "/chat/:path*", "/settings/:path*", "/admin/:path*"],
};
