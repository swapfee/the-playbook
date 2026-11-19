import AuthCardFrame from "../auth-card-frame";
import SignOutButton from "../sign-out-button";

export default function AccessPendingPage() {
  return (
    <AuthCardFrame
      eyebrow="MEMBERSHIP"
      title="Access isn’t active"
      description="Your account is signed in, but an owner must approve its membership before lessons are available."
    >
      <SignOutButton className="auth-submit">Sign out</SignOutButton>
    </AuthCardFrame>
  );
}
