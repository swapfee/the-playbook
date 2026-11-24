import { NextResponse } from "next/server";
import { getAccess } from "../../../../lib/auth/access";
import { getLessonPayload } from "../../../../src/lesson-content";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// Lesson content is per member: never stored by browsers, proxies, or CDNs.
const headers = { "Cache-Control": "private, no-store, max-age=0", Vary: "Cookie" };

function fail(status: number, error: string) {
  return NextResponse.json({ error }, { status, headers });
}

export async function GET(_request: Request, { params }: { params: Promise<{ lessonId: string }> }) {
  // Checked on every request, before the lesson id is even looked at.
  const access = await getAccess();
  if (!access.ok) {
    if (access.reason === "unavailable") return fail(503, "unavailable");
    if (access.reason === "timed-out") return fail(401, "timed_out");
    return fail(access.reason === "unauthenticated" ? 401 : 403, "forbidden");
  }

  const { lessonId } = await params;
  const lesson = getLessonPayload(lessonId);
  if (!lesson) return fail(404, "not_found");

  return NextResponse.json(lesson, { headers });
}
