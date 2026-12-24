import { NextResponse, type NextRequest } from "next/server";

import { auth } from "@/auth";

export const proxy = auth((request: NextRequest & { auth: unknown }) => {
  const isLoggedIn = Boolean(request.auth);
  const isLoginRoute = ["/login", "/signup"].includes(
    request.nextUrl.pathname,
  );

  if (isLoginRoute) {
    if (isLoggedIn) {
      return NextResponse.redirect(new URL("/households", request.url));
    }

    return NextResponse.next();
  }

  if (!isLoggedIn) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|icon.svg|apple-icon|manifest.webmanifest|icons/|sw.js).*)"],
};
