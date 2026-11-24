import { NextResponse, type NextRequest } from "next/server";
import { getAuthClient } from "./lib/descope/auth";
import {
  REFRESH_COOKIE,
  SESSION_COOKIE,
  ACTIVITY_COOKIE,
  activityCookieEntry,
  clearedSessionEntries,
  sessionCookieEntries,
  type CookieEntry,
} from "./lib/auth/cookies";
import { extendsSession, isDocumentNavigation, verifyActivity } from "./lib/auth/inactivity";
import { TIMED_OUT_LOGIN_PATH } from "./lib/auth/inactivity-config";
import { PLAYBOOK_PATH } from "./lib/auth/routes";

// The proxy keeps the Descope session fresh and enforces the inactivity limit.
// Access control lives on the server: requireActiveMember() gates the lesson
// page and the API routes re-check the session and the playbook_member role.
// Static assets under /_next/static are public by design, so nothing private
// may be bundled into them.
function forward(request: NextRequest, entries: CookieEntry[]) {
  for (const entry of entries) {
    if (entry.value) request.cookies.set(entry.name, entry.value);
    else request.cookies.delete(entry.name);
  }
  const response = NextResponse.next({ request: { headers: request.headers } });
  for (const entry of entries) response.cookies.set(entry.name, entry.value, entry.options);
  return response;
}

function withCookies(response: NextResponse, entries: CookieEntry[]) {
  for (const entry of entries) response.cookies.set(entry.name, entry.value, entry.options);
  return response;
}

// The member went too long without interacting. Revoke the Descope session so
// the old refresh token can't be used to sign back in, drop every cookie, and
// answer in the way the caller can act on. Nothing here ever renews the session.
async function endTimedOutSession(
  request: NextRequest,
  sdk: NonNullable<ReturnType<typeof getAuthClient>>,
  refreshJwt: string,
) {
  await Promise.race([
    sdk.logout(refreshJwt).catch(() => undefined),
    new Promise((resolve) => setTimeout(resolve, 3000)),
  ]);

  const cleared = clearedSessionEntries();
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api/")) {
    return withCookies(
      NextResponse.json(
        { error: "timed_out" },
        { status: 401, headers: { "Cache-Control": "private, no-store, max-age=0" } },
      ),
      cleared,
    );
  }

  if (isDocumentNavigation(request.method, request.headers) && pathname.startsWith(PLAYBOOK_PATH)) {
    return withCookies(NextResponse.redirect(new URL(TIMED_OUT_LOGIN_PATH, request.url)), cleared);
  }

  // Landing, sign-in and other public pages carry on as for a signed-out visitor.
  return forward(request, cleared);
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

  const now = Date.now();
  const activity = verifyActivity(request.cookies.get(ACTIVITY_COOKIE)?.value, now);
  if (!activity.ok) return endTimedOutSession(request, sdk, refreshJwt);

  const entries: CookieEntry[] = [];
  let userId: string | undefined;

  const sessionJwt = request.cookies.get(SESSION_COOKIE)?.value;
  if (sessionJwt) {
    try {
      const { token } = await sdk.validateSession(sessionJwt);
      userId = typeof token.sub === "string" ? token.sub : undefined;
    } catch {
      // Expired or invalid: renew it from the refresh token below.
    }
  }

  if (!userId) {
    try {
      const refreshed = await sdk.refreshSession(refreshJwt);
      entries.push(...sessionCookieEntries(refreshed.jwt, refreshed.refreshJwt));
      userId = typeof refreshed.token?.sub === "string" ? refreshed.token.sub : undefined;
    } catch {
      // The refresh token was revoked or expired, e.g. after an owner revoked access.
      return forward(request, clearedSessionEntries());
    }
  }

  // An activity record that belongs to someone else is not this member's record.
  if (!userId || userId !== activity.userId) return endTimedOutSession(request, sdk, refreshJwt);

  // Only a person opening a page or the browser's own activity report moves the
  // clock. Prefetches, polling, and token renewals never do.
  if (extendsSession(request.method, request.nextUrl.pathname, request.headers)) {
    const stamped = activityCookieEntry(userId, now);
    if (stamped) entries.push(stamped);
  }

  return entries.length ? forward(request, entries) : NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|js)$).*)"],
};
