import Link from "next/link";
import { flows } from "../../../lib/descope/flows";
import AuthCardFrame from "../auth-card-frame";
import DescopeFlow from "../descope-flow";

export default function ResetPasswordPage() {
  return (
    <AuthCardFrame
      eyebrow="PASSWORD RESET"
      title="Choose a new password"
      description="Use the link from your email to set a new password for your account."
      footer={
        <Link className="auth-secondary-link" href="/auth/login">
          Back to sign in
        </Link>
      }
    >
      <DescopeFlow flowId={flows.recovery} />
    </AuthCardFrame>
  );
}
