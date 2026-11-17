import Link from "next/link";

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
    <main className="auth-shell">
      <section className="auth-card" aria-labelledby="auth-title">
        <Link className="auth-brand" href="/auth/login">
          THE PLAYBOOK
        </Link>
        <p className="auth-eyebrow">SECURE ACCESS</p>
        <h1 id="auth-title">Link unavailable</h1>
        <p className="auth-description" role="alert">
          {message}
        </p>
        <Link className="auth-submit auth-submit--link" href="/auth/login">
          Return to sign in
        </Link>
        <div className="auth-links">
          <Link className="auth-secondary-link" href="/auth/forgot-password">
            Request a password reset
          </Link>
        </div>
      </section>
    </main>
  );
}
