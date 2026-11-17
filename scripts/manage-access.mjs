import { createClient } from "@supabase/supabase-js";

const USAGE =
  "Usage: node scripts/manage-access.mjs <invite|finish-invite|replace-invite|grant|revoke> <email>";

const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

if (!url || !serviceRoleKey || !siteUrl) {
  console.error(
    "Set the Supabase URL, server-only service-role key, and app site URL in the owner environment.",
  );
  process.exit(1);
}

const supabase = createClient(url, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});
const [command, rawEmail] = process.argv.slice(2);
const email = rawEmail?.trim().toLowerCase();

if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
  console.error(USAGE);
  process.exit(1);
}

class AccessError extends Error {}

class PartialInviteError extends Error {
  constructor(userId, cause) {
    super(cause?.message ?? String(cause));
    this.userId = userId;
  }
}

function describe(error) {
  return error?.message ?? String(error);
}

async function findUserByEmail(targetEmail) {
  for (let page = 1; page <= 100; page += 1) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    const user = data.users.find((candidate) => candidate.email?.toLowerCase() === targetEmail);
    if (user) return user;
    if (data.users.length < 200) return null;
  }
  throw new Error("User lookup exceeded its safety limit.");
}

async function getMembership(userId) {
  const { data, error } = await supabase
    .from("app_memberships")
    .select("status, revoked_at")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

async function activateNeverRevokedMembership(userId) {
  const membership = await getMembership(userId);
  if (membership?.revoked_at) {
    throw new AccessError(
      "This account was revoked. Invites never reactivate revoked accounts; use grant deliberately if intended.",
    );
  }
  if (membership?.status === "active") return "already-active";

  const now = new Date().toISOString();
  if (membership) {
    const { data, error } = await supabase
      .from("app_memberships")
      .update({ status: "active", updated_at: now })
      .eq("user_id", userId)
      .is("revoked_at", null)
      .select("user_id");
    if (error) throw error;
    if (!data?.length)
      throw new AccessError("Membership changed during activation; nothing was activated.");
  } else {
    const { error } = await supabase
      .from("app_memberships")
      .insert({ user_id: userId, status: "active", updated_at: now });
    if (error) throw error;
  }
  return "activated";
}

async function inviteAndActivate(targetEmail) {
  const redirectTo = new URL("/auth/callback?next=/auth/setup-password", siteUrl).toString();
  const { data, error } = await supabase.auth.admin.inviteUserByEmail(targetEmail, { redirectTo });
  if (error) throw new AccessError(`Invitation was not sent: ${describe(error)}`);

  const invitedUser = data?.user;
  if (!invitedUser?.id || invitedUser.email?.toLowerCase() !== targetEmail) {
    throw new PartialInviteError(
      invitedUser?.id ?? "unknown",
      new Error("Supabase did not return the invited user."),
    );
  }

  try {
    await activateNeverRevokedMembership(invitedUser.id);
  } catch (activationError) {
    throw new PartialInviteError(invitedUser.id, activationError);
  }
  return invitedUser.id;
}

async function setRevoked(userId) {
  const now = new Date().toISOString();
  const { error } = await supabase
    .from("app_memberships")
    .upsert(
      { user_id: userId, status: "revoked", revoked_at: now, updated_at: now },
      { onConflict: "user_id" },
    );
  if (error) throw error;
}

try {
  if (command === "invite") {
    const existing = await findUserByEmail(email);
    if (existing) {
      throw new AccessError(
        "An account already exists for this email, so no invitation was sent and nothing changed. " +
          "If an earlier invite was sent but not activated, run finish-invite. If an unused invite expired, run replace-invite.",
      );
    }
    const userId = await inviteAndActivate(email);
    console.log(`Invitation sent and membership activated for ${email} (user ${userId}).`);
  } else if (command === "finish-invite") {
    const user = await findUserByEmail(email);
    if (!user) throw new AccessError("No account exists for this email. Run invite instead.");
    if (!user.invited_at) {
      throw new AccessError(
        "This account was not created by an owner invitation, so it cannot be activated by finish-invite.",
      );
    }
    const result = await activateNeverRevokedMembership(user.id);
    console.log(
      result === "already-active"
        ? `Membership for ${email} was already active. Nothing changed.`
        : `Membership activated for invited account ${email} (user ${user.id}).`,
    );
  } else if (command === "replace-invite") {
    const user = await findUserByEmail(email);
    if (user) {
      const membership = await getMembership(user.id);
      if (
        membership?.revoked_at ||
        !user.invited_at ||
        user.email_confirmed_at ||
        user.last_sign_in_at
      ) {
        throw new AccessError(
          "Only an unconfirmed, never-used, never-revoked invitation can be replaced. Nothing changed.",
        );
      }
      const { error: deleteError } = await supabase.auth.admin.deleteUser(user.id);
      if (deleteError)
        throw new AccessError(`The old invitation could not be removed: ${describe(deleteError)}`);
    }
    const userId = await inviteAndActivate(email);
    console.log(
      `Replacement invitation sent and membership activated for ${email} (user ${userId}).`,
    );
  } else if (command === "grant") {
    const user = await findUserByEmail(email);
    if (!user) throw new AccessError("The account was not found.");
    const { error } = await supabase.auth.admin.updateUserById(user.id, { ban_duration: "none" });
    if (error) throw error;
    const now = new Date().toISOString();
    const { error: membershipError } = await supabase
      .from("app_memberships")
      .upsert(
        { user_id: user.id, status: "active", revoked_at: null, updated_at: now },
        { onConflict: "user_id" },
      );
    if (membershipError) throw membershipError;
    console.log(`Access explicitly granted to ${email}.`);
  } else if (command === "revoke") {
    const user = await findUserByEmail(email);
    if (!user) throw new AccessError("The account was not found.");
    await setRevoked(user.id);
    const { error } = await supabase.auth.admin.updateUserById(user.id, {
      ban_duration: "876000h",
    });
    if (error) {
      throw new AccessError(
        `Membership was revoked (the app now blocks this account), but signing the user out of Supabase failed: ${describe(error)}. Re-run revoke to retry.`,
      );
    }
    console.log(`Access revoked for ${email}.`);
  } else {
    throw new AccessError(USAGE);
  }
} catch (error) {
  if (error instanceof PartialInviteError) {
    console.error(
      [
        "PARTIAL FAILURE: the invitation email WAS sent, but membership was NOT activated.",
        `  Account: ${email} (user ${error.userId})`,
        `  Reason: ${error.message}`,
        "  Current state: the user can accept the invite and set a password, but the app will block them until membership is active.",
        `  Recovery: fix the cause, then run: node scripts/manage-access.mjs finish-invite ${email}`,
        "  Do not run invite again; it will refuse because the account now exists.",
      ].join("\n"),
    );
    process.exitCode = 2;
  } else if (error instanceof AccessError) {
    console.error(`Access operation failed: ${error.message}`);
    process.exitCode = 1;
  } else {
    console.error(
      `Access operation failed: ${describe(error)}. Check the account state and owner credentials, then retry.`,
    );
    process.exitCode = 1;
  }
}
