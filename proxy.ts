import { NextResponse, type NextRequest } from "next/server";
import { decideBundleAccess } from "./lib/auth/access";
import { SESSION_COOKIE } from "./lib/auth/session";

function isClientBundle(pathname: string) {
  return pathname.startsWith("/_next/static/chunks/") && /\.(?:js|mjs|map)$/.test(pathname);
}

const noStore = { "Cache-Control": "private, no-store" };

export async function proxy(request: NextRequest) {
  if (!process.env.NEXT_PUBLIC_DESCOPE_PROJECT_ID) {
    return new NextResponse("Authentication is temporarily unavailable.", {
      status: 503,
      headers: noStore,
    });
  }

  if (isClientBundle(request.nextUrl.pathname)) {
    const access = await decideBundleAccess(request.cookies.get(SESSION_COOKIE)?.value);
    if (!access.ok) return new NextResponse(null, { status: 404, headers: noStore });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
