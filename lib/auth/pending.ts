import "server-only";
import { cookies } from "next/headers";
import { getAuthClient } from "../descope/auth";
import { PENDING_COOKIE, PENDING_MAX_AGE, PENDING_PATH, cookieOptions } from "./cookies";

export type LinkPurpose = "invite" | "reset";

export type PendingCredential = { purpose: LinkPurpose; refreshJwt: string; loginId: string };

function isPurpose(value: string): value is LinkPurpose {
  return value === "invite" || value === "reset";
}

export async function storePending(purpose: LinkPurpose, refreshJwt: string) {
  (await cookies()).set(PENDING_COOKIE, `${purpose}.${refreshJwt}`, {
    ...cookieOptions(PENDING_MAX_AGE, PENDING_PATH),
  });
}

export async function clearPending() {
  (await cookies()).set(PENDING_COOKIE, "", cookieOptions(0, PENDING_PATH));
}

// Confirms with Descope that the verified link's credential is still live and
// returns the login ID it belongs to. The login ID comes from Descope, never
// from the form, so a password can only be set for the invited account.
export async function readPending(): Promise<PendingCredential | null> {
  const raw = (await cookies()).get(PENDING_COOKIE)?.value;
  if (!raw) return null;

  const separator = raw.indexOf(".");
  const purpose = raw.slice(0, separator);
  const refreshJwt = raw.slice(separator + 1);
  if (separator < 1 || !isPurpose(purpose) || !refreshJwt) return null;

  const sdk = getAuthClient();
  if (!sdk) return null;

  try {
    const me = await sdk.me(refreshJwt);
    const loginId = me.ok ? me.data?.loginIds?.[0] : undefined;
    return loginId ? { purpose, refreshJwt, loginId } : null;
  } catch {
    return null;
  }
}
