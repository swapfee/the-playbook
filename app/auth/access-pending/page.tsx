import Link from "next/link";

export default function AccessPendingPage() {
  return (
    <main className="auth-shell">
      <section className="auth-card" aria-labelledby="auth-title">
        <Link className="auth-brand" href="/auth/login">
          THE PLAYBOOK
        </Link>
        <p className="auth-eyebrow">MEMBERSHIP</p>
        <h1 id="auth-title">Access isn’t active</h1>
        <p className="auth-description">
          Your account is signed in, but an owner must approve its membership before lessons are
          available.
        </p>
        <Link className="auth-submit auth-submit--link" href="/auth/login">
          Return to sign in
        </Link>
      </section>
    </main>
  );
}
