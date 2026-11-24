import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ACTIVITY_COOKIE } from "../../../lib/auth/cookies";
import { remainingMs, verifyActivity } from "../../../lib/auth/inactivity";
import { getSessionFromCookies } from "../../../lib/auth/session";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const headers = { "Cache-Control": "private, no-store, max-age=0", Vary: "Cookie" };

function reply(status: number, body: Record<string, unknown>) {
  return NextResponse.json(body, { status, headers });
}

// GET reports how long the session has left and never extends it. POST is the
// browser's activity report; the proxy has already refused it if the session
// timed out, and has already stamped the new activity time if it did not.
async function describeSession() {
  const session = await getSessionFromCookies();
  if (session.state === "unavailable") return reply(503, { error: "unavailable" });
  if (session.state === "timed-out") return reply(401, { error: "timed_out" });
  if (session.state !== "valid") return reply(401, { error: "unauthenticated" });

  const now = Date.now();
  const activity = verifyActivity((await cookies()).get(ACTIVITY_COOKIE)?.value, now);
  if (!activity.ok) return reply(401, { error: "timed_out" });
  return reply(200, { remainingMs: remainingMs(activity.at, now) });
}

export const GET = describeSession;
export const POST = describeSession;
