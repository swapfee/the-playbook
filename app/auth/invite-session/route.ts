import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "../../../lib/supabase/server";

function redirectToError() {
  return new NextResponse(null, {
    status: 303,
    headers: {
      "Cache-Control": "private, no-store, max-age=0",
      Location: "/auth/error?reason=invalid",
    },
  });
}

function isSameOriginRequest(request: NextRequest) {
  const originHeader = request.headers.get("origin");
  const requestHost = request.headers.get("host");
  if (!originHeader || !requestHost) return false;

  try {
    const origin = new URL(originHeader);
    return (
      (origin.protocol === "http:" || origin.protocol === "https:") &&
      origin.pathname === "/" &&
      !origin.search &&
      !origin.hash &&
      origin.host.toLowerCase() === requestHost.toLowerCase()
    );
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return new NextResponse(null, {
      status: 403,
      headers: { "Cache-Control": "private, no-store, max-age=0" },
    });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return redirectToError();
  }

  const accessToken = formData.get("access_token");
  const refreshToken = formData.get("refresh_token");
  if (
    formData.get("type") !== "invite" ||
    typeof accessToken !== "string" ||
    accessToken.length > 8192 ||
    typeof refreshToken !== "string" ||
    refreshToken.length > 2048
  ) {
    return redirectToError();
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });

    if (error || !data.user) return redirectToError();
    return new NextResponse(null, {
      status: 303,
      headers: {
        "Cache-Control": "private, no-store, max-age=0",
        Location: "/auth/setup-password",
      },
    });
  } catch {
    return redirectToError();
  }
}
