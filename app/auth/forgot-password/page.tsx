import Link from "next/link";
import { requestPasswordResetAction } from "../../../lib/auth/actions";

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; error?: string }>;
}) {
  const params = await searchParams;
  return (
    <main className="auth-shell">
      <section className="auth-card" aria-labelledby="auth-title">
        <Link className="auth-brand" href="/auth/login">
          THE PLAYBOOK
        </Link>
        <p className="auth-eyebrow">ACCOUNT RECOVERY</p>
        <h1 id="auth-title">Reset your password</h1>
        <p className="auth-description">
          If the address is eligible, we&apos;ll send a secure reset link.
        </p>
        {params.sent ? (
          <p className="auth-notice" role="status">
            Check your inbox for a password reset link.
          </p>
        ) : null}
        {params.error ? (
          <p className="auth-error" role="alert">
            {params.error === "invalid"
              ? "Enter a valid email address."
              : params.error === "rate"
                ? "Too many requests. Wait a moment before trying again."
                : "We couldn’t send the reset email. Try again shortly."}
          </p>
        ) : null}
        <form className="auth-form" action={requestPasswordResetAction}>
          <label htmlFor="email">Email address</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
          />
          <button className="auth-submit" type="submit">
            Send reset link
          </button>
        </form>
        <Link className="auth-secondary-link" href="/auth/login">
          Return to sign in
        </Link>
      </section>
    </main>
  );
}
