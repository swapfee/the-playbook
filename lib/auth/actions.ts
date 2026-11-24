"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuthClient, getPasswordPolicy } from "../descope/auth";
import { getManagementClient } from "../descope/management";
import {
  REFRESH_COOKIE,
  activityCookieEntry,
  clearedSessionEntries,
  jwtSubject,
  sessionCookieEntries,
} from "./cookies";
import { classifyPasswordUpdateFailure } from "./password-update";
import { MAX_PASSWORD_LENGTH, unmetRequirements } from "./password-policy";
import { clearPending, readPending, storePending, type LinkPurpose } from "./pending";
import { PLAYBOOK_PATH } from "./routes";
import { getSessionFromCookies } from "./session";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LINK_TOKEN_PATTERN = /^[A-Za-z0-9._~-]{16,4096}$/;

function readEmail(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  return email.length <= 254 && EMAIL_PATTERN.test(email) ? email : null;
}

async function writeSession(sessionJwt: string, refreshJwt?: string) {
  const store = await cookies();
  for (const entry of sessionCookieEntries(sessionJwt, refreshJwt)) store.set(entry.name, entry.value, entry.options);

  // Signing in or setting a password is the start of the member's inactivity clock.
  const userId = jwtSubject(sessionJwt);
  const activity = userId ? activityCookieEntry(userId, Date.now()) : null;
  if (activity) store.set(activity.name, activity.value, activity.options);
}

async function clearSession() {
  const store = await cookies();
  for (const entry of clearedSessionEntries()) store.set(entry.name, entry.value, entry.options);
}

// Builds absolute links for Descope emails from configuration, not from the
// request's Host header, so a forged host can't redirect a reset link.
async function appOrigin() {
  if (process.env.APP_URL) return new URL(process.env.APP_URL).origin;

  if (process.env.NODE_ENV !== "production") {
    const requestHeaders = await headers();
    const host = (requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "").split(",")[0].trim();
    const proto = (requestHeaders.get("x-forwarded-proto") ?? "https").split(",")[0].trim();
    return host ? `${proto}://${host}` : null;
  }

  const vercelHost =
    process.env.VERCEL_ENV === "production" ? process.env.VERCEL_PROJECT_PRODUCTION_URL : process.env.VERCEL_URL;
  return vercelHost ? `https://${vercelHost}` : null;
}

export async function signInAction(formData: FormData) {
  const sdk = getAuthClient();
  if (!sdk) redirect("/auth/login?error=unavailable");

  const email = readEmail(formData);
  const password = String(formData.get("password") ?? "");
  if (!email || !password || password.length > MAX_PASSWORD_LENGTH) redirect("/auth/login?error=credentials");

  let result: Awaited<ReturnType<typeof sdk.password.signIn>>;
  try {
    result = await sdk.password.signIn(email, password);
  } catch {
    redirect("/auth/login?error=unavailable");
  }

  if (!result.ok || !result.data?.sessionJwt) {
    if (result.code === 429) redirect("/auth/login?error=rate");
    if (result.error?.errorCode === "E061001") redirect("/auth/login?error=unavailable");
    redirect("/auth/login?error=credentials");
  }

  await writeSession(result.data.sessionJwt, result.data.refreshJwt);
  // Signing in proves identity only; the lesson page still requires the
  // playbook_member role before it renders anything.
  redirect(PLAYBOOK_PATH);
}

// Invite and reset emails link to a confirmation screen rather than consuming
// the one-time token on GET, so an email scanner that follows the link cannot
// burn it. The token is verified here, before any password screen is shown.
export async function acceptLinkAction(formData: FormData) {
  const purpose: LinkPurpose = formData.get("purpose") === "reset" ? "reset" : "invite";
  const token = String(formData.get("token") ?? "");
  const sdk = getAuthClient();
  if (!sdk) redirect("/auth/error?reason=unavailable");
  if (!LINK_TOKEN_PATTERN.test(token)) redirect("/auth/error?reason=link");

  let verified: Awaited<ReturnType<typeof sdk.magicLink.verify>>;
  try {
    verified = await sdk.magicLink.verify(token);
  } catch {
    redirect("/auth/error?reason=unavailable");
  }

  const refreshJwt = verified.ok ? verified.data?.refreshJwt : undefined;
  if (!refreshJwt) redirect(verified.code === 429 ? "/auth/error?reason=rate" : "/auth/error?reason=link");

  // A link opened while another account is signed in must not leave that
  // account's session active on this device.
  await clearSession();
  await storePending(purpose, refreshJwt);
  redirect(purpose === "invite" ? "/auth/setup-password" : "/auth/reset-password");
}

export async function setPasswordAction(formData: FormData) {
  const pending = await readPending();
  if (!pending) {
    await clearPending();
    redirect("/auth/error?reason=expired");
  }

  const page = pending.purpose === "invite" ? "/auth/setup-password" : "/auth/reset-password";
  const password = String(formData.get("password") ?? "");
  const confirmation = String(formData.get("confirmPassword") ?? "");
  const policy = await getPasswordPolicy();

  // Every failure below returns to the same screen with the pending credential
  // intact, so a weak password can be corrected without a new invite.
  if (password.length > MAX_PASSWORD_LENGTH || unmetRequirements(password, policy).length) {
    redirect(`${page}?error=requirements`);
  }
  if (password !== confirmation) redirect(`${page}?error=mismatch`);

  const sdk = getAuthClient();
  if (!sdk) redirect(`${page}?error=unavailable`);

  let updated: Awaited<ReturnType<typeof sdk.password.update>>;
  try {
    updated = await sdk.password.update(pending.loginId, password, pending.refreshJwt);
  } catch {
    redirect(`${page}?error=unavailable`);
  }

  if (!updated.ok) {
    const failure = classifyPasswordUpdateFailure(updated.code, updated.error?.errorCode);
    if (failure === "expired") {
      await clearPending();
      redirect("/auth/error?reason=expired");
    }
    redirect(`${page}?error=${failure}`);
  }

  // The new password ends every earlier session, including the link's own.
  await sdk.logoutAll(pending.refreshJwt).catch(() => undefined);
  await clearPending();

  const signedIn = await sdk.password.signIn(pending.loginId, password).catch(() => null);
  if (!signedIn?.ok || !signedIn.data?.sessionJwt) redirect("/auth/login?notice=password-set");

  await writeSession(signedIn.data.sessionJwt, signedIn.data.refreshJwt);
  redirect(PLAYBOOK_PATH);
}

export async function requestPasswordResetAction(formData: FormData) {
  const email = readEmail(formData);
  if (!email) redirect("/auth/forgot-password?error=invalid");

  const sdk = getAuthClient();
  const origin = await appOrigin();
  if (!sdk || !origin) redirect("/auth/forgot-password?error=unavailable");

  const result = await sdk.password.sendReset(email, `${origin}/auth/reset`).catch(() => null);
  if (result?.code === 429) redirect("/auth/forgot-password?error=rate");

  // Same response whether or not the address has an account, so the form
  // can't be used to discover members.
  redirect("/auth/forgot-password?sent=1");
}

// Ends every session for the signed-in user on every device.
export async function signOutEverywhereAction() {
  const sdk = getAuthClient();
  const refreshJwt = (await cookies()).get(REFRESH_COOKIE)?.value;
  let revoked = false;

  if (sdk && refreshJwt) {
    const result = await sdk.logoutAll(refreshJwt).catch(() => null);
    revoked = Boolean(result?.ok);
  }

  if (!revoked) {
    const session = await getSessionFromCookies();
    const management = getManagementClient();
    if (session.state === "valid" && management) {
      await management.management.user.logoutUserByUserId(session.userId).catch(() => {
        console.error("[auth] could not revoke Descope sessions during sign-out");
      });
    }
  }

  await clearSession();
}
