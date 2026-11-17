import { redirect } from "next/navigation";
import Link from "next/link";
import { setInitialPasswordAction } from "../../../lib/auth/actions";
import { createClient } from "../../../lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function SetupPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) redirect("/auth/error?reason=invalid");
  const params = await searchParams;

  return (
    <main className="auth-shell">
      <section className="auth-card" aria-labelledby="auth-title">
        <Link className="auth-brand" href="/auth/login">
          THE PLAYBOOK
        </Link>
        <p className="auth-eyebrow">INVITATION ACCEPTED</p>
        <h1 id="auth-title">Create your password</h1>
        <p className="auth-description">Choose a password with at least 12 characters.</p>
        {params.error ? (
          <p className="auth-error" role="alert">
            {params.error === "password"
              ? "Passwords must match and contain at least 12 characters."
              : params.error === "weak"
                ? "That password is too weak or has appeared in a data breach. Try a longer, more unique one."
                : params.error === "expired"
                  ? "Your invitation session expired. Request a new link and try again."
                  : "We couldn’t update your password. Request a new link and try again."}
          </p>
        ) : null}
        <form className="auth-form" action={setInitialPasswordAction}>
          <label htmlFor="password">New password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={12}
            maxLength={72}
            required
          />
          <label htmlFor="confirmPassword">Confirm password</label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            minLength={12}
            maxLength={72}
            required
          />
          <button className="auth-submit" type="submit">
            Set password
          </button>
        </form>
      </section>
    </main>
  );
}
