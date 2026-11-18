import Link from "next/link";
import AuthCardFrame from "../auth-card-frame";

export default async function AuthErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const params = await searchParams;
  const message =
    params.reason === "missing"
      ? "This link did not include the verification information needed to continue. Ask your administrator to send a new invitation."
      : params.reason === "expired"
        ? "This link has expired. Request a fresh link to continue."
        : "This link is invalid or has already been used. Request a fresh link to continue.";

  return (
    <AuthCardFrame eyebrow="SECURE ACCESS" title="Link unavailable" description={message}>
      <Link className="auth-submit auth-submit--link" href="/auth/login">
        Return to sign in
      </Link>
      <div className="auth-links">
        <Link className="auth-secondary-link" href="/auth/forgot-password">
          Request a password reset
        </Link>
      </div>
    </AuthCardFrame>
  );
}
