import { createHmac, timingSafeEqual } from "node:crypto";
import { ACTIVITY_HEADER, INACTIVITY_LIMIT_MS, SESSION_ENDPOINT } from "./inactivity-config";

// The server's record of when this browser last did something. It is a signed
// timestamp bound to the user, so it can't be forged or moved between members,
// and it is only ever written by the server. It lives in a persistent cookie, so
// closing the browser or restarting the device never resets the timer.
//
// The signing key is derived from the Descope management key, which the server
// already holds, so no new secret has to be configured.
function signingKey(): Buffer | null {
  const base = process.env.DESCOPE_MANAGEMENT_KEY?.trim();
  return base ? createHmac("sha256", base).update("playbook-activity-cookie:v1").digest() : null;
}

function sign(key: Buffer, payload: string) {
  return createHmac("sha256", key).update(payload).digest("base64url");
}

export function createActivityValue(userId: string, at: number, key: Buffer | null = signingKey()) {
  if (!key || !userId) return null;
  const payload = `${Buffer.from(userId).toString("base64url")}.${Math.floor(at)}`;
  return `${payload}.${sign(key, payload)}`;
}

export type ActivityCheck = { ok: true; userId: string; at: number } | { ok: false };

// A missing, malformed, forged, or expired value all mean the same thing: the
// member has been inactive too long, so there is nothing to reactivate.
export function verifyActivity(
  value: string | undefined,
  now: number,
  key: Buffer | null = signingKey(),
): ActivityCheck {
  if (!value || !key) return { ok: false };

  const parts = value.split(".");
  if (parts.length !== 3) return { ok: false };
  const [encodedUser, rawAt, signature] = parts;

  const expected = Buffer.from(sign(key, `${encodedUser}.${rawAt}`));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) return { ok: false };

  const at = Number(rawAt);
  const userId = Buffer.from(encodedUser, "base64url").toString("utf8");
  if (!Number.isFinite(at) || !userId) return { ok: false };
  // A few seconds of skew between server instances is fine; a far-future stamp is not.
  if (at > now + 60_000) return { ok: false };
  if (now - at > INACTIVITY_LIMIT_MS) return { ok: false };

  return { ok: true, userId, at };
}

export function remainingMs(at: number, now: number) {
  return Math.max(0, Math.min(INACTIVITY_LIMIT_MS, at + INACTIVITY_LIMIT_MS - now));
}

// A person opening or reloading a page. Prefetches, RSC payload requests, and
// background fetches are not navigation, so they never extend a session.
export function isDocumentNavigation(method: string, headers: Pick<Headers, "get" | "has">) {
  if (method !== "GET") return false;
  if (headers.has("rsc") || headers.has("next-router-prefetch")) return false;

  const purpose = `${headers.get("sec-purpose") ?? ""} ${headers.get("purpose") ?? ""}`.toLowerCase();
  if (purpose.includes("prefetch")) return false;

  const mode = headers.get("sec-fetch-mode");
  if (mode) {
    const destination = headers.get("sec-fetch-dest");
    // The v0 preview loads the app inside an iframe.
    return mode === "navigate" && (!destination || ["document", "iframe", "frame"].includes(destination));
  }
  return (headers.get("accept") ?? "").includes("text/html");
}

// The browser's explicit, throttled "the member is doing something" report.
export function isActivityPing(method: string, pathname: string, headers: Pick<Headers, "get">) {
  return method === "POST" && pathname === SESSION_ENDPOINT && headers.get(ACTIVITY_HEADER) === "1";
}

export function extendsSession(
  method: string,
  pathname: string,
  headers: Pick<Headers, "get" | "has">,
) {
  return isDocumentNavigation(method, headers) || isActivityPing(method, pathname, headers);
}
