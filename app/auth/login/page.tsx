import Link from "next/link";
import { signInAction } from "../../../lib/auth/actions";

const errors: Record<string, string> = {
  credentials: "Email or password is incorrect.",
  confirm: "Confirm your email with the latest invitation link before signing in.",
  rate: "Too many attempts. Wait a moment and try again.",
  unavailable: "Sign-in is temporarily unavailable. Try again shortly.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const params = await searchParams;
  const error = params.error ? errors[params.error] : undefined;

  return (
    <main className="auth-shell">
      <section className="auth-card" aria-labelledby="auth-title">
        <Link className="auth-brand" href="/auth/login">
          THE PLAYBOOK
        </Link>
        <p className="auth-eyebrow">PRIVATE LEARNING SPACE</p>
        <h1 id="auth-title">Sign in</h1>
        <p className="auth-description">Use the email address associated with your invitation.</p>
        {params.notice === "signed-out" ? (
          <p className="auth-notice" role="status">
            You have been signed out.
          </p>
        ) : null}
        {error ? (
          <p className="auth-error" role="alert">
            {error}
          </p>
        ) : null}
        <form className="auth-form" action={signInAction}>
          <label htmlFor="email">Email address</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
          />
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
          <button className="auth-submit" type="submit">
            Sign in
          </button>
        </form>
        <Link className="auth-secondary-link" href="/auth/forgot-password">
          Forgot your password?
        </Link>
      </section>
    </main>
  );
}
