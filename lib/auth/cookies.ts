import { createActivityValue } from "./inactivity";
import { INACTIVITY_LIMIT_MS } from "./inactivity-config";

export const SESSION_COOKIE = "DS";
export const REFRESH_COOKIE = "DSR";
// Holds the Descope refresh token from a verified invite or reset link until a
// password is saved. Scoped to /auth so lesson routes never see it.
export const PENDING_COOKIE = "pb_pending";
export const PENDING_PATH = "/auth";
export const PENDING_MAX_AGE = 30 * 60;

// The v0 preview runs the app inside a cross-site iframe, which only accepts
// SameSite=None cookies. Deployed builds use Lax.
const sameSite = process.env.NODE_ENV === "production" ? ("lax" as const) : ("none" as const);

export function cookieOptions(maxAge: number, path = "/") {
  return { httpOnly: true, secure: true, sameSite, path, maxAge };
}

function secondsUntilExpiry(jwt: string, fallback: number) {
  try {
    const payload = JSON.parse(Buffer.from(jwt.split(".")[1] ?? "", "base64url").toString("utf8"));
    if (typeof payload.exp === "number") return Math.max(0, Math.floor(payload.exp - Date.now() / 1000));
  } catch {
    // Fall through to the fallback lifetime; Descope still validates the token itself.
  }
  return fallback;
}

export type CookieEntry = { name: string; value: string; options: ReturnType<typeof cookieOptions> };

// Signed record of the member's last genuine activity; see ./inactivity.ts.
export const ACTIVITY_COOKIE = "pb_activity";

export function activityCookieEntry(userId: string, at: number): CookieEntry | null {
  const value = createActivityValue(userId, at);
  return value ? { name: ACTIVITY_COOKIE, value, options: cookieOptions(Math.ceil(INACTIVITY_LIMIT_MS / 1000)) } : null;
}

// The user id inside a token Descope has just issued to this request.
export function jwtSubject(jwt: string) {
  try {
    const payload = JSON.parse(Buffer.from(jwt.split(".")[1] ?? "", "base64url").toString("utf8"));
    return typeof payload.sub === "string" && payload.sub ? (payload.sub as string) : null;
  } catch {
    return null;
  }
}

export function sessionCookieEntries(sessionJwt: string, refreshJwt?: string): CookieEntry[] {
  const entries: CookieEntry[] = [
    { name: SESSION_COOKIE, value: sessionJwt, options: cookieOptions(secondsUntilExpiry(sessionJwt, 600)) },
  ];
  if (refreshJwt) {
    entries.push({
      name: REFRESH_COOKIE,
      value: refreshJwt,
      options: cookieOptions(secondsUntilExpiry(refreshJwt, 60 * 60 * 24 * 7)),
    });
  }
  return entries;
}

export function clearedSessionEntries(): CookieEntry[] {
  return [SESSION_COOKIE, REFRESH_COOKIE, ACTIVITY_COOKIE].map((name) => ({
    name,
    value: "",
    options: cookieOptions(0),
  }));
}
