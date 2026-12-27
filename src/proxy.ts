import { getSessionCookie } from "better-auth/cookies";
import { NextRequest, NextResponse } from "next/server";

const publicUrl = ["/signin", "/signup", "/forgot-password", "/otp"];

export async function proxy(req: NextRequest) {
  const pathname = req.nextUrl.pathname;
  const origin = req.nextUrl.origin;
  const sessionCookie = getSessionCookie(req);

  // Always let the auth pages through. The cookie may be expired or invalid, and
  // redirecting on it would loop with the pages that send such users to /signin.
  // src/app/(auth)/layout.tsx redirects users whose session is valid.
  if (publicUrl.some((u) => pathname.startsWith(u))) {
    return NextResponse.next();
  }

  // THIS IS NOT SECURE!
  // This is the recommended approach to optimistically redirect users
  // We recommend handling auth checks in each page/route
  if (!sessionCookie) {
    return NextResponse.redirect(new URL(`/signin?from=${pathname}`, origin));
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/signin",
    "/signup",
    "/",
    "/otp",
    "/forgot-password",
    "/dashboard/:path*",
  ],
};
