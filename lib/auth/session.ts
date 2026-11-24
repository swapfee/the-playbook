import { cookies } from "next/headers";
import { getAuthClient } from "../descope/auth";
import { ACTIVITY_COOKIE, SESSION_COOKIE } from "./cookies";
import { verifyActivity } from "./inactivity";

export type SessionResult =
  | { state: "valid"; userId: string; roles: string[] }
  | { state: "none" }
  | { state: "timed-out" }
  | { state: "unavailable" };

function readRoles(claims: Record<string, unknown>) {
  const roles = claims.roles;
  return Array.isArray(roles) ? roles.filter((role): role is string => typeof role === "string") : [];
}

export async function validateSessionToken(token: string | undefined): Promise<SessionResult> {
  const sdk = getAuthClient();
  if (!sdk) return { state: "unavailable" };
  if (!token) return { state: "none" };

  try {
    const { token: claims } = await sdk.validateSession(token);
    const userId = typeof claims.sub === "string" ? claims.sub : "";
    return userId ? { state: "valid", userId, roles: readRoles(claims) } : { state: "none" };
  } catch {
    return { state: "none" };
  }
}

// The proxy has already renewed an expired session token from the refresh
// cookie, so this only needs to validate the session token itself, then confirm
// the member has been active within the inactivity limit. A valid Descope token
// with no fresh activity record is a timed-out session, never a signed-in one.
export async function getSessionFromCookies(): Promise<SessionResult> {
  const store = await cookies();
  const result = await validateSessionToken(store.get(SESSION_COOKIE)?.value);
  if (result.state !== "valid") return result;

  const activity = verifyActivity(store.get(ACTIVITY_COOKIE)?.value, Date.now());
  if (!activity.ok || activity.userId !== result.userId) return { state: "timed-out" };
  return result;
}
