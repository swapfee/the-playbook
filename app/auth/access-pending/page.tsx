import Link from "next/link";
import AuthCardFrame from "../auth-card-frame";

export default function AccessPendingPage() {
  return (
    <AuthCardFrame
      eyebrow="MEMBERSHIP"
      title="Access isn’t active"
      description="Your account is signed in, but an owner must approve its membership before lessons are available."
    >
      <Link className="auth-submit auth-submit--link" href="/auth/login">
        Return to sign in
      </Link>
    </AuthCardFrame>
  );
}
