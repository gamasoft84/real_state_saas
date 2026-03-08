import { NextResponse } from "next/server";

import { auth } from "@/auth";

const publicPaths = ["/login", "/register"];

export default auth((request) => {
  const { pathname } = request.nextUrl;

  const isPublicPath = publicPaths.some((path) => pathname.startsWith(path));

  if (
    isPublicPath ||
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/public") ||
    pathname.startsWith("/api/public")
  ) {
    return NextResponse.next();
  }

  if (!request.auth) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|images).*)"],
};
