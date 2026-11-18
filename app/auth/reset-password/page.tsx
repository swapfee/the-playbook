import { redirect } from "next/navigation";
import { resetPasswordAction } from "../../../lib/auth/actions";
import { createClient } from "../../../lib/supabase/server";
import AuthCardFrame from "../auth-card-frame";
import NewPasswordForm from "../new-password-form";

export const dynamic = "force-dynamic";

export default async function ResetPasswordPage({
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
      eyebrow="ACCOUNT RECOVERY"
      title="Choose a new password"
      description="Use at least 12 characters for your new password."
      footer="Access is by invitation only. Contact your administrator if you need help."
    >
      <NewPasswordForm
        key={params.error ?? "none"}
        action={resetPasswordAction}
        submitLabel="Update password"
        serverError={
          params.error
            ? params.error === "password"
              ? "Passwords must match and contain at least 12 characters."
              : "We couldn’t update your password. Request a new link and try again."
            : undefined
        }
      />
    </AuthCardFrame>
  );
}
