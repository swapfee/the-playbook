import Link from "next/link";
import AuthCardFrame from "../auth-card-frame";

export default async function AuthErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const params = await searchParams;
  const unavailable = params.reason === "unavailable";

  return (
    <AuthCardFrame
      eyebrow="SECURE ACCESS"
      title={unavailable ? "Access is unavailable" : "Something went wrong"}
      description={
        unavailable
          ? "We could not confirm your access right now. Try again in a moment."
          : "We could not complete that request. Return to sign in and try again."
      }
    >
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
