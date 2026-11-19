"use client";

import { useState } from "react";
import Link from "next/link";
import { signInAction } from "../../../lib/auth/actions";
import { MAX_PASSWORD_LENGTH } from "../../../lib/auth/password-policy";

type LoginPanelProps = {
  error?: string;
  notice?: string;
};

export default function LoginPanel({ error, notice }: LoginPanelProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <main className="auth-shell">
      <header className="auth-header">
        <Link className="auth-brand" href="/auth/login">
          THE PLAYBOOK
        </Link>
        <span className="auth-header-note">PRIVATE ACCESS</span>
      </header>

      <div className="auth-center">
        <div className="auth-card-tilt">
          <section className="auth-card" aria-labelledby="auth-title">
            <p className="auth-eyebrow">MEMBER SIGN IN</p>
            <h1 id="auth-title">Welcome back</h1>
            <p className="auth-description">Sign in to continue to your private learning space.</p>

            {notice ? (
              <p className="auth-notice" role="status">
                {notice}
              </p>
            ) : null}
            {error ? (
              <p className="auth-error" role="alert">
                {error}
              </p>
            ) : null}

            <form className="auth-form" action={signInAction}>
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

              <div className="auth-field">
                <label htmlFor="password">Password</label>
                <div className="auth-input-wrap">
                  <svg className="auth-field-icon" viewBox="0 0 24 24" aria-hidden="true">
                    <rect x="4.5" y="10" width="15" height="11" rx="2" />
                    <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                  </svg>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    maxLength={MAX_PASSWORD_LENGTH}
                  />
                  <button
                    className="auth-password-toggle"
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((visible) => !visible)}
                  >
                    {showPassword ? (
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                        <path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c5 0 8.3 4.6 9 6.5a9 9 0 0 1-2.7 3.8M6.2 6.2A12 12 0 0 0 3 11.5C3.7 13.4 7 18 12 18c1 0 2-.2 2.8-.5" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M2.8 12s3.2-6.5 9.2-6.5 9.2 6.5 9.2 6.5-3.2 6.5-9.2 6.5S2.8 12 2.8 12Z" />
                        <circle cx="12" cy="12" r="2.5" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <div className="auth-form-options">
                <span>Use your invitation email</span>
                <Link className="auth-forgot-link" href="/auth/forgot-password">
                  Forgot password?
                </Link>
              </div>

              <button className="auth-submit" type="submit">
                Sign in
                <span aria-hidden="true">→</span>
              </button>
            </form>

            <footer className="auth-card-footer">
              Access is by invitation only. Contact your administrator if you need help.
            </footer>
          </section>
        </div>
      </div>
    </main>
  );
}
