import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "../../../lib/supabase/server";
import { safeAuthDestination } from "../../../lib/auth/redirects";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const errorCode = searchParams.get("error_code") ?? searchParams.get("error");
  const safeError = errorCode?.includes("expired") ? "expired" : "invalid";
  if (errorCode) {
    return NextResponse.redirect(new URL(`/auth/error?reason=${safeError}`, request.url));
  }

  const type = searchParams.get("type");
  const fallback =
    type === "invite" ? "/auth/setup-password" : type === "recovery" ? "/auth/reset-password" : "/";
  const destination = safeAuthDestination(searchParams.get("next"), fallback);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const supabase = await createClient();

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(destination, request.url));
  } else if (tokenHash && (type === "invite" || type === "recovery")) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type,
    });
    if (!error) return NextResponse.redirect(new URL(destination, request.url));
  }

  return NextResponse.redirect(new URL("/auth/error?reason=expired", request.url));
}
