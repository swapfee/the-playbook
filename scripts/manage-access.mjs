import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

if (!url || !serviceRoleKey || !siteUrl) {
  console.error("Set the Supabase URL, server-only service-role key, and app site URL in the owner environment.");
  process.exit(1);
}

const supabase = createClient(url, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});
const [command, rawEmail] = process.argv.slice(2);
const email = rawEmail?.trim().toLowerCase();

if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
  console.error("Usage: node scripts/manage-access.mjs <invite|replace-invite|grant|revoke> <email>");
  process.exit(1);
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

async function sendInvitation(targetEmail) {
  const redirectTo = new URL("/auth/callback?next=/auth/setup-password", siteUrl).toString();
  const { error } = await supabase.auth.admin.inviteUserByEmail(targetEmail, { redirectTo });
  if (error) throw error;
}

async function setMembership(userId, status) {
  const { error } = await supabase.from("app_memberships").upsert(
    { user_id: userId, status, updated_at: new Date().toISOString() },
    { onConflict: "user_id" },
  );
  if (error) throw error;
}

try {
  if (command === "invite") {
    await sendInvitation(email);
  } else if (command === "replace-invite") {
    const user = await findUserByEmail(email);
    if (user) {
      const { data: membership, error } = await supabase
        .from("app_memberships")
        .select("status")
        .eq("user_id", user.id)
        .maybeSingle();
      if (error || membership?.status !== "revoked" || !user.invited_at || user.email_confirmed_at || user.last_sign_in_at) {
        throw new Error("Only an unconfirmed, never-used, revoked invitation can be replaced.");
      }
      const { error: deleteError } = await supabase.auth.admin.deleteUser(user.id);
      if (deleteError) throw deleteError;
    }
    await sendInvitation(email);
  } else if (command === "grant") {
    const user = await findUserByEmail(email);
    if (!user) throw new Error("The invited account was not found.");
    const { error } = await supabase.auth.admin.updateUserById(user.id, { ban_duration: "none" });
    if (error) throw error;
    await setMembership(user.id, "active");
  } else if (command === "revoke") {
    const user = await findUserByEmail(email);
    if (!user) throw new Error("The account was not found.");
    await setMembership(user.id, "revoked");
    const { error } = await supabase.auth.admin.updateUserById(user.id, { ban_duration: "876000h" });
    if (error) throw error;
  } else {
    throw new Error("Usage: node scripts/manage-access.mjs <invite|replace-invite|grant|revoke> <email>");
  }

  console.log("Access operation completed.");
} catch {
  console.error("Access operation failed. Check the account state and owner credentials, then retry.");
  process.exitCode = 1;
}
