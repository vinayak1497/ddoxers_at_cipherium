import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const protectedApiPrefixes = [
  "/api/v1/simulations",
  "/api/v1/actions",
  "/api/v1/security-score",
];

export function proxy(req: NextRequest) {
  const pathname = req.nextUrl.pathname;

  const isProtectedApi = protectedApiPrefixes.some((prefix) =>
    pathname.startsWith(prefix),
  );

  if (!isProtectedApi) {
    return NextResponse.next();
  }

  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Missing Bearer token" }, { status: 401 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/v1/:path*"],
};
