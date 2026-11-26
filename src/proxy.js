import { NextResponse } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/jwt";

// Proxy (formerly Middleware): fast, optimistic route protection based on the JWT cookie.
// Real authorization is still checked on the server in pages, actions and route handlers.
export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const session = await verifySession(request.cookies.get(SESSION_COOKIE)?.value);

  if (!session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Role-based routing: citizens cannot open the officer dashboard.
  if (pathname.startsWith("/dashboard") && session.role === "CITIZEN") {
    return NextResponse.redirect(new URL("/complaints", request.url));
  }

  // Basic security headers
  const response = NextResponse.next();
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  return response;
}

export const config = {
  matcher: ["/complaints/:path*", "/dashboard/:path*"],
};
