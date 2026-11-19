import Link from "next/link";
import Script from "next/script";
import type { ReactNode } from "react";

type AuthCardFrameProps = {
  eyebrow: string;
  title: string;
  description: string;
  headerNote?: string;
  children: ReactNode;
  footer?: ReactNode;
};

export default function AuthCardFrame({
  eyebrow,
  title,
  description,
  headerNote = "PRIVATE ACCESS",
  children,
  footer,
}: AuthCardFrameProps) {
  return (
    <>
      <main className="auth-shell">
        <header className="auth-header">
          <Link className="auth-brand" href="/auth/login">
            THE PLAYBOOK
          </Link>
          <span className="auth-header-note">{headerNote}</span>
        </header>

        <div className="auth-center">
          <div className="auth-card-tilt">
            <section className="auth-card" aria-labelledby="auth-title">
              <p className="auth-eyebrow">{eyebrow}</p>
              <h1 id="auth-title">{title}</h1>
              <p className="auth-description">{description}</p>
              {children}
              {footer ? <footer className="auth-card-footer">{footer}</footer> : null}
            </section>
          </div>
        </div>
      </main>
      <Script src="/login-spotlight.js" strategy="afterInteractive" />
    </>
  );
}
