import { NextResponse } from "next/server";

// Access control lives on the server: requireActiveMember() gates the lesson page
// and the video route re-checks the Descope session and playbook_member role.
// Static assets under /_next/static are public by design, so nothing private may
// be bundled into them.
export function proxy() {
  if (!process.env.NEXT_PUBLIC_DESCOPE_PROJECT_ID) {
    return new NextResponse("Authentication is temporarily unavailable.", {
      status: 503,
      headers: { "Cache-Control": "private, no-store" },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
