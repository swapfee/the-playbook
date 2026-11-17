import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "../../../lib/supabase/server";
import { safeAuthDestination } from "../../../lib/auth/redirects";

function getFailureReason(error?: { code?: string | null; message?: string | null }) {
  const details = `${error?.code ?? ""} ${error?.message ?? ""}`.toLowerCase();
  return details.includes("expired") ? "expired" : "invalid";
}

function redirectToError(request: NextRequest, reason: string) {
  return NextResponse.redirect(new URL(`/auth/error?reason=${reason}`, request.url));
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const type = searchParams.get("type");
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const errorCode = searchParams.get("error_code") ?? searchParams.get("error");

  if (errorCode) {
    const errorDescription = searchParams.get("error_description");
    return redirectToError(
      request,
      getFailureReason({ code: errorCode, message: errorDescription }),
    );
  }

  if (!code && !tokenHash) return redirectToError(request, "missing");
  if (!code && type !== "invite" && type !== "recovery") {
    return redirectToError(request, "invalid");
  }

  const fallback =
    type === "invite" ? "/auth/setup-password" : type === "recovery" ? "/auth/reset-password" : "/";
  const destination = safeAuthDestination(searchParams.get("next"), fallback);
  const supabase = await createClient();

  const { error } = code
    ? await supabase.auth.exchangeCodeForSession(code)
    : await supabase.auth.verifyOtp({
        token_hash: tokenHash!,
        type: type as "invite" | "recovery",
      });

  if (error) return redirectToError(request, getFailureReason(error));
  return NextResponse.redirect(new URL(destination, request.url));
}
