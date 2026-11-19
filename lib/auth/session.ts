import { cookies } from "next/headers";
import { getAuthClient } from "../descope/auth";
import { SESSION_COOKIE } from "./cookies";

export type SessionResult =
  | { state: "valid"; userId: string; roles: string[] }
  | { state: "none" }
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
// cookie, so this only needs to validate the session token itself.
export async function getSessionFromCookies(): Promise<SessionResult> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return validateSessionToken(token);
}
