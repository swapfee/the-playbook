import { NextResponse } from "next/server";
import { getAccess } from "../../../../lib/auth/access";
import { getLessonPlaybackId, isKnownLesson } from "../../../../lib/video/lessons";
import { signPlaybackTokens } from "../../../../lib/video/mux";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const headers = { "Cache-Control": "private, no-store" };

function fail(status: number, error: string) {
  return NextResponse.json({ error }, { status, headers });
}

export async function GET(_request: Request, { params }: { params: Promise<{ lessonId: string }> }) {
  const access = await getAccess();
  if (!access.ok) {
    if (access.reason === "unavailable") return fail(503, "unavailable");
    return fail(access.reason === "unauthenticated" ? 401 : 403, "forbidden");
  }

  const { lessonId } = await params;
  if (!isKnownLesson(lessonId)) return fail(404, "not_found");

  const playbackId = getLessonPlaybackId(lessonId);
  const keyId = process.env.MUX_SIGNING_KEY_ID;
  const privateKey = process.env.MUX_SIGNING_PRIVATE_KEY;
  if (!playbackId || !keyId || !privateKey) return fail(503, "unavailable");

  try {
    return NextResponse.json(signPlaybackTokens(playbackId, keyId, privateKey), { headers });
  } catch {
    // A malformed key is a configuration fault; never echo it or the cause.
    return fail(503, "unavailable");
  }
}
