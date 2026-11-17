import LoginPanel from "./login-panel";

const errors: Record<string, string> = {
  credentials: "Email or password is incorrect.",
  confirm: "Confirm your email with the latest invitation link before signing in.",
  rate: "Too many attempts. Wait a moment and try again.",
  unavailable: "Sign-in is temporarily unavailable. Try again shortly.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const params = await searchParams;
  const error = params.error ? errors[params.error] : undefined;

  return (
    <>
      <LoginPanel error={error} notice={params.notice === "signed-out"} />
      <script src="/login-spotlight.js" defer />
    </>
  );
}
