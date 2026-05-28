import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

// Fallback JWT secret consistent with lib/auth.ts
const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "local-dev-jwt-key-2026-uniconnect-secret-random-signature-key-change"
);

export async function middleware(request: NextRequest) {
  const token = request.cookies.get("uniconnect_token")?.value;
  const { pathname } = request.nextUrl;

  const isProtectedRoute = pathname.startsWith("/dashboard");
  const isAuthRoute = pathname.startsWith("/login") || pathname.startsWith("/register");

  if (isProtectedRoute) {
    if (!token) {
      const redirectUrl = new URL("/login", request.url);
      return NextResponse.redirect(redirectUrl);
    }

    try {
      // Validate signature & expiration
      await jwtVerify(token, JWT_SECRET);
      return NextResponse.next();
    } catch (err) {
      console.warn("JWT Verification failed in middleware, redirecting to login:", err);
      // Clear token and redirect
      const response = NextResponse.redirect(new URL("/login", request.url));
      response.cookies.delete("uniconnect_token");
      return response;
    }
  }

  if (isAuthRoute) {
    if (token) {
      try {
        await jwtVerify(token, JWT_SECRET);
        // Already authenticated, skip auth screens
        return NextResponse.redirect(new URL("/dashboard", request.url));
      } catch (err) {
        // Token invalid, allow accessing auth page
      }
    }
  }

  return NextResponse.next();
}

// Config to specify matching route paths
export const config = {
  matcher: ["/dashboard/:path*", "/login", "/register"],
};
