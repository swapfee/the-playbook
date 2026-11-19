import { NextResponse, type NextRequest } from "next/server";
import { getAuthClient } from "./lib/descope/auth";
import { REFRESH_COOKIE, SESSION_COOKIE, clearedSessionEntries, sessionCookieEntries, type CookieEntry } from "./lib/auth/cookies";

// The proxy only keeps the Descope session fresh. Access control lives on the
// server: requireActiveMember() gates the lesson page and the video route
// re-checks the session and the playbook_member role. Static assets under
// /_next/static are public by design, so nothing private may be bundled into them.
function forward(request: NextRequest, entries: CookieEntry[]) {
  for (const entry of entries) {
    if (entry.value) request.cookies.set(entry.name, entry.value);
    else request.cookies.delete(entry.name);
  }
  const response = NextResponse.next({ request: { headers: request.headers } });
  for (const entry of entries) response.cookies.set(entry.name, entry.value, entry.options);
  return response;
}

export async function proxy(request: NextRequest) {
  const sdk = getAuthClient();
  if (!sdk) {
    return new NextResponse("Authentication is temporarily unavailable.", {
      status: 503,
      headers: { "Cache-Control": "private, no-store" },
    });
  }

  const refreshJwt = request.cookies.get(REFRESH_COOKIE)?.value;
  if (!refreshJwt) return NextResponse.next();

  const sessionJwt = request.cookies.get(SESSION_COOKIE)?.value;
  if (sessionJwt) {
    try {
      await sdk.validateSession(sessionJwt);
      return NextResponse.next();
    } catch {
      // Expired or invalid: renew it from the refresh token below.
    }
  }

  try {
    const refreshed = await sdk.refreshSession(refreshJwt);
    return forward(request, sessionCookieEntries(refreshed.jwt, refreshed.refreshJwt));
  } catch {
    // The refresh token was revoked or expired, e.g. after an owner revoked access.
    return forward(request, clearedSessionEntries());
  }
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|js)$).*)"],
};
