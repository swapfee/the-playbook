import Script from "next/script";
import { redirect } from "next/navigation";
import { PLAYBOOK_PATH } from "../../../lib/auth/routes";
import { getSessionFromCookies } from "../../../lib/auth/session";
import LoginPanel from "./login-panel";

export const dynamic = "force-dynamic";

const errors: Record<string, string> = {
  credentials: "Email or password is incorrect.",
  rate: "Too many attempts. Wait a moment and try again.",
  unavailable: "Sign-in is temporarily unavailable. Try again shortly.",
};

const notices: Record<string, string> = {
  "signed-out": "You have been signed out.",
  "password-set": "Your password is set. Sign in with it to continue.",
  inactive: "You were signed out due to inactivity.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const params = await searchParams;
  const session = await getSessionFromCookies();
  if (session.state === "valid") redirect(PLAYBOOK_PATH);

  return (
    <>
      <LoginPanel
        error={params.error ? (errors[params.error] ?? errors.unavailable) : undefined}
        notice={
          params.notice
            ? notices[params.notice]
            : session.state === "timed-out"
              ? notices.inactive
              : undefined
        }
      />
      <Script src="/login-spotlight.js" strategy="afterInteractive" />
    </>
  );
}
