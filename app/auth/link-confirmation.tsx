import Link from "next/link";
import { acceptLinkAction } from "../../lib/auth/actions";
import type { LinkPurpose } from "../../lib/auth/pending";
import AuthCardFrame from "./auth-card-frame";

const copy: Record<LinkPurpose, { eyebrow: string; title: string; description: string; submit: string; footer: string }> = {
  invite: {
    eyebrow: "INVITATION",
    title: "Accept your invitation",
    description: "Confirm this invitation to create the password for your private learning space.",
    submit: "Accept invitation",
    footer: "This invitation is personal. If it was not meant for you, close this page.",
  },
  reset: {
    eyebrow: "ACCOUNT RECOVERY",
    title: "Reset your password",
    description: "Confirm this reset link to choose a new password for your account.",
    submit: "Continue",
    footer: "If you didn’t request a password reset, you can close this page.",
  },
};

export default function LinkConfirmation({ purpose, token }: { purpose: LinkPurpose; token?: string }) {
  const text = copy[purpose];

  if (!token) {
    return (
      <AuthCardFrame
        eyebrow={text.eyebrow}
        title="This link is incomplete"
        description="Open the most recent email link again, or request a new one."
      >
        <Link className="auth-submit auth-submit--link" href="/auth/login">
          Return to sign in
        </Link>
      </AuthCardFrame>
    );
  }

  return (
    <AuthCardFrame eyebrow={text.eyebrow} title={text.title} description={text.description} footer={text.footer}>
      <form className="auth-form" action={acceptLinkAction}>
        <input type="hidden" name="purpose" value={purpose} />
        <input type="hidden" name="token" value={token} />
        <button className="auth-submit" type="submit">
          {text.submit}
          <span aria-hidden="true">→</span>
        </button>
      </form>
    </AuthCardFrame>
  );
}
