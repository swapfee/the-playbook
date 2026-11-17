"use server";

import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { authCallbackUrl } from "./redirects";
import { createAdminClient } from "../supabase/admin";
import { createClient } from "../supabase/server";

function emailFrom(formData: FormData) {
  return String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
}

function validEmail(email: string) {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function safePassword(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  const confirmation = String(formData.get("confirmPassword") ?? "");
  return password.length >= 12 && password.length <= 72 && password === confirmation
    ? password
    : null;
}

type AuthAttemptDecision = "allowed" | "limited" | "unavailable";

async function consumeAuthAttempt(
  kind: "login" | "recovery",
  email: string,
): Promise<AuthAttemptDecision> {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceRoleKey) return "unavailable";

  try {
    const requestHeaders = await headers();
    const forwardedFor = requestHeaders.get("x-forwarded-for");
    const ip = forwardedFor?.split(",")[0]?.trim() || requestHeaders.get("x-real-ip") || "unknown";
    const bucketHash = (value: string) =>
      createHmac("sha256", serviceRoleKey).update(`${kind}:${value}`).digest("hex");
    const admin = createAdminClient();
    const [emailResult, ipResult] = await Promise.all([
      admin.rpc("consume_auth_rate_limit", {
        p_bucket_hash: bucketHash(`email:${email}`),
        p_limit: kind === "login" ? 8 : 4,
        p_window_seconds: 900,
      }),
      admin.rpc("consume_auth_rate_limit", {
        p_bucket_hash: bucketHash(`ip:${ip}`),
        p_limit: 40,
        p_window_seconds: 900,
      }),
    ]);

    if (emailResult.error || ipResult.error) return "unavailable";
    if (emailResult.data !== true || ipResult.data !== true) return "limited";
    return "allowed";
  } catch {
    return "unavailable";
  }
}

export async function signInAction(formData: FormData) {
  const email = emailFrom(formData);
  const password = String(formData.get("password") ?? "");
  if (!validEmail(email) || !password) redirect("/auth/login?error=credentials");
  const attempt = await consumeAuthAttempt("login", email);
  if (attempt === "limited") redirect("/auth/login?error=rate");
  if (attempt === "unavailable") redirect("/auth/login?error=unavailable");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.status === 429 || error.code?.includes("rate_limit")) {
      redirect("/auth/login?error=rate");
    }
    if (error.code === "email_not_confirmed") redirect("/auth/login?error=confirm");
    redirect("/auth/login?error=credentials");
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError || !user) {
    await supabase.auth.signOut({ scope: "local" });
    redirect("/auth/login?error=unavailable");
  }

  const { data: membership, error: membershipError } = await supabase
    .from("app_memberships")
    .select("status")
    .eq("user_id", user.id)
    .maybeSingle();

  if (membershipError || membership?.status !== "active") {
    await supabase.auth.signOut({ scope: "local" });
    redirect("/auth/access-pending");
  }

  redirect("/");
}

export async function requestPasswordResetAction(formData: FormData) {
  const email = emailFrom(formData);
  if (!validEmail(email)) redirect("/auth/forgot-password?error=invalid");
  const attempt = await consumeAuthAttempt("recovery", email);
  if (attempt === "limited") redirect("/auth/forgot-password?error=rate");
  if (attempt === "unavailable") redirect("/auth/forgot-password?error=unavailable");

  let failed = false;
  let errorStatus: number | undefined;
  let errorCode: string | undefined;

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: authCallbackUrl("/auth/reset-password"),
    });
    failed = Boolean(error);
    errorStatus = error?.status;
    errorCode = error?.code;
  } catch {
    redirect("/auth/forgot-password?error=unavailable");
  }

  if (failed && (errorStatus === 429 || errorCode?.includes("rate_limit"))) {
    redirect("/auth/forgot-password?error=rate");
  }
  if (failed) redirect("/auth/forgot-password?error=unavailable");
  redirect("/auth/forgot-password?sent=1");
}

export async function setInitialPasswordAction(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError || !user) redirect("/auth/error?reason=invalid");

  const password = safePassword(formData);
  if (!password) redirect("/auth/setup-password?error=password");

  const { error } = await supabase.auth.updateUser({ password });
  if (error && error.code !== "same_password") {
  console.error("[auth] initial password update failed:", error.code ?? error.status);
  redirect(`/auth/setup-password?error=${passwordErrorReason(error.code)}`);
  }
  await redirectToMembership(supabase, user.id);
  }
  
  function passwordErrorReason(code: string | undefined) {
  if (code === "weak_password") return "weak";
  if (code === "reauthentication_needed" || code === "session_expired" || code === "session_not_found") {
  return "expired";
  }
  return "unavailable";
  }

export async function resetPasswordAction(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError || !user) redirect("/auth/error?reason=invalid");

  const password = safePassword(formData);
  if (!password) redirect("/auth/reset-password?error=password");

  const { error } = await supabase.auth.updateUser({ password });
  if (error) redirect("/auth/reset-password?error=unavailable");
  await redirectToMembership(supabase, user.id);
}

async function redirectToMembership(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
): Promise<never> {
  const { data: membership, error } = await supabase
    .from("app_memberships")
    .select("status")
    .eq("user_id", userId)
    .maybeSingle();

  if (!error && membership?.status === "active") redirect("/");
  redirect("/auth/access-pending");
}

export async function signOutAction() {
  const supabase = await createClient();
  try {
    const { error } = await supabase.auth.signOut({ scope: "global" });
    if (error) await supabase.auth.signOut({ scope: "local" });
  } catch {
    try {
      await supabase.auth.signOut({ scope: "local" });
    } catch {}
  }
  redirect("/auth/login?notice=signed-out");
}
