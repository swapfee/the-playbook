import { redirect } from "next/navigation";
import { getLiveMembership, hasMemberRole } from "./membership";
import { getSessionFromCookies, validateSessionToken, type SessionResult } from "./session";

export type AccessDecision =
  | { ok: true; userId: string }
  | { ok: false; reason: "unauthenticated" | "inactive" | "unavailable" };

// Pages and API routes: the signed session proves who the user is, and the role
// is re-read from Descope so a revoked member loses access on the next request.
async function decideLiveAccess(session: SessionResult): Promise<AccessDecision> {
  if (session.state === "unavailable") return { ok: false, reason: "unavailable" };
  if (session.state !== "valid") return { ok: false, reason: "unauthenticated" };

  const membership = await getLiveMembership(session.userId);
  if (membership === "unavailable") return { ok: false, reason: "unavailable" };
  if (membership !== "member") return { ok: false, reason: "inactive" };

  return { ok: true, userId: session.userId };
}

// Static JavaScript bundles are requested in bulk, so the proxy trusts the role
// inside the signed session token instead of calling Descope for every file.
// Revocation ends the user's sessions, so that window closes with the token.
export async function decideBundleAccess(token: string | undefined): Promise<AccessDecision> {
  const session = await validateSessionToken(token);
  if (session.state === "unavailable") return { ok: false, reason: "unavailable" };
  if (session.state !== "valid") return { ok: false, reason: "unauthenticated" };
  if (!hasMemberRole(session.roles)) return { ok: false, reason: "inactive" };

  return { ok: true, userId: session.userId };
}

export async function getAccess() {
  return decideLiveAccess(await getSessionFromCookies());
}

export async function requireActiveMember() {
  const access = await getAccess();
  if (access.ok) return { userId: access.userId };

  if (access.reason === "unauthenticated") redirect("/auth/login");
  if (access.reason === "inactive") redirect("/auth/access-pending");
  redirect("/auth/error?reason=unavailable");
}
