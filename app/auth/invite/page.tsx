import { flows } from "../../../lib/descope/flows";
import AuthCardFrame from "../auth-card-frame";
import DescopeFlow from "../descope-flow";

export default function InvitePage() {
  return (
    <AuthCardFrame
      eyebrow="INVITATION"
      title="Set up your access"
      description="Confirm your invitation and choose a password to open your private learning space."
      footer="This invitation is personal. If it was not meant for you, close this page."
    >
      <DescopeFlow flowId={flows.invite} />
    </AuthCardFrame>
  );
}
