import { redirect } from "next/navigation";
import { getPasswordPolicy } from "../../lib/descope/auth";
import { setPasswordAction } from "../../lib/auth/actions";
import { describePolicy } from "../../lib/auth/password-policy";
import { readPending, type LinkPurpose } from "../../lib/auth/pending";
import AuthCardFrame from "./auth-card-frame";
import NewPasswordForm from "./new-password-form";

const errors: Record<string, string> = {
  mismatch: "Passwords don’t match. Re-enter the same password in both fields.",
  weak: "That password was rejected as too weak. Choose a longer, more unique one — your link is still valid.",
  rate: "Too many attempts. Wait a moment and try again — your link is still valid.",
  unavailable: "We couldn’t save your password right now. Try again shortly — your link is still valid.",
};

const copy: Record<LinkPurpose, { eyebrow: string; title: string; submit: string; footer: string }> = {
  invite: {
    eyebrow: "INVITATION ACCEPTED",
    title: "Create your password",
    submit: "Set password",
    footer: "You’ll use this password with your invitation email to sign in.",
  },
  reset: {
    eyebrow: "ACCOUNT RECOVERY",
    title: "Choose a new password",
    submit: "Update password",
    footer: "Saving a new password signs you out on every other device.",
  },
};

// Renders only after a verified invite or reset link; otherwise the visitor is
// sent to the error page and no password form is shown.
export default async function PasswordScreen({ purpose, error }: { purpose: LinkPurpose; error?: string }) {
  const pending = await readPending();
  if (!pending) redirect("/auth/error?reason=expired");
  if (pending.purpose !== purpose) {
    redirect(pending.purpose === "invite" ? "/auth/setup-password" : "/auth/reset-password");
  }

  const policy = await getPasswordPolicy();
  const text = copy[purpose];
  const serverError = error
    ? error === "requirements"
      ? `Password doesn’t meet the requirements. ${describePolicy(policy)}`
      : (errors[error] ?? errors.unavailable)
    : undefined;

  return (
    <AuthCardFrame
      eyebrow={text.eyebrow}
      title={text.title}
      description={`Setting the password for ${pending.loginId}.`}
      footer={text.footer}
    >
      <NewPasswordForm
        key={error ?? "none"}
        action={setPasswordAction}
        policy={policy}
        submitLabel={text.submit}
        serverError={serverError}
      />
    </AuthCardFrame>
  );
}
