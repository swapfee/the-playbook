import { cookies } from "next/headers";
import { createSdk } from "@descope/nextjs-sdk/server";

export const SESSION_COOKIE = "DS";

export type SessionResult =
  | { state: "valid"; userId: string; roles: string[] }
  | { state: "none" }
  | { state: "unavailable" };

let cachedSdk: ReturnType<typeof createSdk> | undefined;

function getSdk() {
  const projectId = process.env.NEXT_PUBLIC_DESCOPE_PROJECT_ID;
  if (!projectId) return null;
  cachedSdk ??= createSdk({ projectId });
  return cachedSdk;
}

function readRoles(claims: Record<string, unknown>) {
  const roles = claims.roles;
  return Array.isArray(roles) ? roles.filter((role): role is string => typeof role === "string") : [];
}

export async function validateSessionToken(token: string | undefined): Promise<SessionResult> {
  const sdk = getSdk();
  if (!sdk) return { state: "unavailable" };
  if (!token) return { state: "none" };

  try {
    const { token: claims } = await sdk.validateJwt(token);
    const userId = typeof claims.sub === "string" ? claims.sub : "";
    return userId ? { state: "valid", userId, roles: readRoles(claims) } : { state: "none" };
  } catch {
    return { state: "none" };
  }
}

export async function getSessionFromCookies(): Promise<SessionResult> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return validateSessionToken(token);
}
