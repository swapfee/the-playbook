import Link from "next/link";
import AuthCardFrame from "../auth-card-frame";

const reasons: Record<string, { title: string; description: string }> = {
  unavailable: {
    title: "Access is unavailable",
    description: "We could not confirm your access right now. Try again in a moment.",
  },
  link: {
    title: "This link can’t be used",
    description: "It has expired or was already used. Ask your administrator for a new invitation, or request a new reset link.",
  },
  expired: {
    title: "Your setup session expired",
    description: "For your security, password setup must finish within 30 minutes. Open a new invitation or reset link to try again.",
  },
  rate: {
    title: "Too many attempts",
    description: "Wait a moment, then open the link from your email again.",
  },
};

const fallback = {
  title: "Something went wrong",
  description: "We could not complete that request. Return to sign in and try again.",
};

export default async function AuthErrorPage({ searchParams }: { searchParams: Promise<{ reason?: string }> }) {
  const params = await searchParams;
  const text = (params.reason && reasons[params.reason]) || fallback;

  return (
    <AuthCardFrame eyebrow="SECURE ACCESS" title={text.title} description={text.description}>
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
