import { redirect } from "next/navigation";
import { setInitialPasswordAction } from "../../../lib/auth/actions";
import { createClient } from "../../../lib/supabase/server";
import AuthCardFrame from "../auth-card-frame";
import NewPasswordForm from "../new-password-form";

export const dynamic = "force-dynamic";

const errors: Record<string, string> = {
  password: "Passwords must match and contain at least 12 characters.",
  weak: "That password is too weak or has appeared in a data breach. Try a longer, more unique one.",
  expired: "Your invitation session expired. Request a new link and try again.",
};

export default async function SetupPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) redirect("/auth/error?reason=invalid");
  const params = await searchParams;

  return (
    <AuthCardFrame
      eyebrow="INVITATION ACCEPTED"
      title="Create your password"
      description="Choose a password with at least 12 characters to finish setting up your account."
      footer="You'll use this password with your invitation email to sign in."
    >
      <NewPasswordForm
        key={params.error ?? "none"}
        action={setInitialPasswordAction}
        submitLabel="Set password"
        serverError={
          params.error
            ? (errors[params.error] ?? "We couldn’t update your password. Request a new link and try again.")
            : undefined
        }
      />
    </AuthCardFrame>
  );
}
