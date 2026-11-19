import Link from "next/link";
import { flows } from "../../../lib/descope/flows";
import AuthCardFrame from "../auth-card-frame";
import DescopeFlow from "../descope-flow";

export default function ForgotPasswordPage() {
  return (
    <AuthCardFrame
      eyebrow="PASSWORD RESET"
      title="Reset your password"
      description="Enter the email your invitation was sent to and we will send you a reset link."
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
