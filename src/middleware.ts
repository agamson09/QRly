import { NextRequest, NextResponse } from "next/server";

const PROTECTED_PREFIX = "/dashboard";

export function middleware(req: NextRequest) {
  // Cheap cookie presence check; full JWT verification happens server-side.
  const hasSession = Boolean(req.cookies.get("qrly_session")?.value);
  const isProtected = req.nextUrl.pathname.startsWith(PROTECTED_PREFIX);

  if (isProtected && !hasSession) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("next", req.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }
  if ((req.nextUrl.pathname === "/login" || req.nextUrl.pathname === "/register") && hasSession) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/register"],
};
