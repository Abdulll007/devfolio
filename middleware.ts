import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export default auth(async (req) => {
  const isLoggedIn = !!req.auth;
  const { pathname } = req.nextUrl;

  const protectedRoutes = ["/dashboard", "/editor", "/analytics", "/settings"];
  const isProtected = protectedRoutes.some((r) => pathname.startsWith(r));
  const isOnboarding = pathname.startsWith("/onboarding");
  const isAuthPage = pathname === "/login";

  // Redirect unauthenticated users away from protected routes
  if (isProtected && !isLoggedIn) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Redirect logged-in users away from login
  if (isAuthPage && isLoggedIn) {
    const onboardingDone = req.auth?.user?.onboardingDone;
    return NextResponse.redirect(
      new URL(onboardingDone ? "/dashboard" : "/onboarding", req.url)
    );
  }

  // Redirect to onboarding if not done
  if (isProtected && isLoggedIn && !req.auth?.user?.onboardingDone) {
    return NextResponse.redirect(new URL("/onboarding", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/editor/:path*",
    "/analytics/:path*",
    "/settings/:path*",
    "/onboarding/:path*",
    "/login",
  ],
};