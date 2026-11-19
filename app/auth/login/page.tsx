import { flows } from "../../../lib/descope/flows";
import AuthCardFrame from "../auth-card-frame";
import DescopeFlow from "../descope-flow";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const params = await searchParams;

  return (
    <AuthCardFrame
      eyebrow="MEMBER SIGN IN"
      title="Welcome back"
      description="Sign in to continue to your private learning space."
      footer="Access is by invitation only. Contact your administrator if you need help."
    >
      {params.notice === "signed-out" ? (
        <p className="auth-notice" role="status">
          You have been signed out.
        </p>
      ) : null}
      <DescopeFlow flowId={flows.signIn} continueIfSignedIn={params.notice !== "signed-out"} />
    </AuthCardFrame>
  );
}
