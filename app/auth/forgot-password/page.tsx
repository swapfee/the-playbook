import Link from "next/link";
import { requestPasswordResetAction } from "../../../lib/auth/actions";
import AuthCardFrame from "../auth-card-frame";

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; error?: string }>;
}) {
  const params = await searchParams;
  return (
    <AuthCardFrame
      eyebrow="ACCOUNT RECOVERY"
      title="Reset your password"
      description="If the address is eligible, we'll send a secure reset link."
      footer={
        <Link className="auth-forgot-link" href="/auth/login">
          Return to sign in
        </Link>
      }
    >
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
        <div className="auth-field">
          <label htmlFor="email">Email</label>
          <div className="auth-input-wrap">
            <svg className="auth-field-icon" viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
              <path d="m4.5 7 7.5 5.5L19.5 7" />
            </svg>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="you@company.com"
              autoComplete="email"
              required
              maxLength={254}
            />
          </div>
        </div>
        <button className="auth-submit" type="submit">
          Send reset link
          <span aria-hidden="true">→</span>
        </button>
      </form>
    </AuthCardFrame>
  );
}
