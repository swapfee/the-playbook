import { NextResponse } from "next/server";
import { getAccess } from "../../../../lib/auth/access";
import { signedEmbedUrl } from "../../../../lib/video/bunny";
import { getLessonSource } from "../../../../lib/video/lessons";

export const dynamic = "force-dynamic";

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
  const source = getLessonSource(lessonId);
  if (!source) return fail(404, "not_found");

  const tokenKey = process.env.BUNNY_EMBED_TOKEN_KEY;
  if (!tokenKey) return fail(503, "unavailable");

  const url = signedEmbedUrl(source.libraryId, source.videoId, tokenKey);
  return NextResponse.json({ url }, { headers });
}
