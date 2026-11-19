#!/usr/bin/env node
// One-time Supabase -> Descope membership migration. Stages are separate on purpose:
//   export  read Supabase (read-only) into .migration/memberships.json
//   plan    dry run: map every member to a Descope identity, change nothing
//   apply   assign the role / send invitations (requires --confirm; emails only with --send-invites)
//   verify  compare Descope against the export; exits non-zero on any mismatch
// Supabase data is never modified, so it stays available for rollback.
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import DescopeClient from "@descope/node-sdk";

const ROLE = "playbook_member";
const DIR = ".migration";
const EXPORT_FILE = `${DIR}/memberships.json`;
const PLAN_FILE = `${DIR}/plan.json`;

const [stage, ...flags] = process.argv.slice(2);
const has = (flag) => flags.includes(flag);

function fail(message) {
  console.error(message);
  process.exit(1);
}

function describe(error) {
  return error?.message ?? error?.errorDescription ?? JSON.stringify(error);
}

const sha = (text) => createHash("sha256").update(text).digest("hex");
const holdsRole = (user) => (user.roleNames ?? []).includes(ROLE);

async function readJson(file) {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch {
    fail(`Could not read ${file}. Run the earlier stages first.`);
  }
}

function descopeUsers() {
  const projectId = process.env.NEXT_PUBLIC_DESCOPE_PROJECT_ID;
  const managementKey = process.env.DESCOPE_MANAGEMENT_KEY;
  if (!projectId || !managementKey) fail("Set NEXT_PUBLIC_DESCOPE_PROJECT_ID and DESCOPE_MANAGEMENT_KEY.");
  return DescopeClient({ projectId, managementKey }).management.user;
}

async function loadDescopeUser(users, email) {
  const response = await users.load(email);
  if (response.ok) return response.data;
  if (response.code === 404 || /not found/i.test(response.error?.errorDescription ?? "")) return null;
  fail(`Descope lookup failed for ${email}: ${describe(response.error)}`);
}

async function exportStage() {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) fail("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to read the legacy data.");

  const { createClient } = await import("@supabase/supabase-js");
  const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

  const authUsers = new Map();
  for (let page = 1; ; page += 1) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 });
    if (error) fail(`Could not list Supabase users: ${describe(error)}`);
    for (const user of data.users) authUsers.set(user.id, user);
    if (data.users.length < 200) break;
  }

  const { data: memberships, error } = await supabase
    .from("app_memberships")
    .select("user_id, status, revoked_at, created_at");
  if (error) fail(`Could not read app_memberships: ${describe(error)}`);

  const rows = memberships.map((membership) => {
    const user = authUsers.get(membership.user_id);
    return {
      supabaseUserId: membership.user_id,
      email: user?.email?.trim().toLowerCase() ?? null,
      status: membership.status,
      revokedAt: membership.revoked_at,
      createdAt: membership.created_at,
    };
  });

  await mkdir(DIR, { recursive: true });
  await writeFile(EXPORT_FILE, JSON.stringify({ exportedAt: new Date().toISOString(), rows }, null, 2));

  const counts = rows.reduce((acc, row) => ({ ...acc, [row.status]: (acc[row.status] ?? 0) + 1 }), {});
  console.log(`Exported ${rows.length} memberships to ${EXPORT_FILE}:`, counts);
}

function validateExport(rows) {
  const problems = [];
  const seen = new Map();
  for (const row of rows) {
    if (!row.email) problems.push(`${row.supabaseUserId}: no email on the Supabase user`);
    if (!["active", "revoked"].includes(row.status)) problems.push(`${row.email}: unknown status "${row.status}"`);
    if (row.email) {
      if (seen.has(row.email)) problems.push(`${row.email}: appears twice (${seen.get(row.email)} and ${row.supabaseUserId})`);
      seen.set(row.email, row.supabaseUserId);
    }
  }
  return problems;
}

async function planStage() {
  const { rows } = await readJson(EXPORT_FILE);
  const problems = validateExport(rows);
  if (problems.length > 0) fail(`Fix the export before planning:\n- ${problems.join("\n- ")}`);

  const users = descopeUsers();
  const plan = [];
  for (const row of rows) {
    const user = await loadDescopeUser(users, row.email);

    let action;
    if (row.status === "revoked") action = user && holdsRole(user) ? "remove-role" : "no-access";
    else if (!user) action = "invite";
    else if (holdsRole(user)) action = "already-member";
    else if (user.verifiedEmail && user.status === "enabled") action = "grant-role";
    else action = "needs-review";

    plan.push({ ...row, action, descopeUserId: user?.userId ?? null });
  }

  const exportHash = sha(JSON.stringify(rows));
  await writeFile(PLAN_FILE, JSON.stringify({ exportHash, plannedAt: new Date().toISOString(), plan }, null, 2));
  console.table(plan.map(({ email, status, action, descopeUserId }) => ({ email, status, action, descopeUserId })));
  console.log(`Plan written to ${PLAN_FILE}. Nothing was changed. Review it, then run apply --confirm.`);
  if (plan.some((item) => item.action === "needs-review")) {
    console.log('Rows marked "needs-review" are skipped by apply until you resolve them by hand.');
  }
}

async function applyStage() {
  if (!has("--confirm")) fail("Refusing to change anything without --confirm. Review the plan first.");

  const { rows } = await readJson(EXPORT_FILE);
  const { exportHash, plan } = await readJson(PLAN_FILE);
  if (sha(JSON.stringify(rows)) !== exportHash) fail("The export changed after planning. Re-run plan and review it again.");

  const users = descopeUsers();
  const inviteUrl = process.env.DESCOPE_INVITE_URL;
  const approved = (process.env.DESCOPE_APPROVED_INVITE_ORIGINS ?? "https://orderfilled.info").split(",").map((o) => o.trim());
  if (has("--send-invites") && (!inviteUrl || !approved.includes(new URL(inviteUrl).origin))) {
    fail("--send-invites needs DESCOPE_INVITE_URL on an origin listed in DESCOPE_APPROVED_INVITE_ORIGINS.");
  }

  const results = [];
  for (const item of plan) {
    switch (item.action) {
      case "invite": {
        const created = await users.invite(item.email, {
          email: item.email,
          roles: [ROLE],
          sendMail: has("--send-invites"),
          ...(has("--send-invites") ? { inviteUrl } : {}),
        });
        if (!created.ok) fail(`Descope refused ${item.email}: ${describe(created.error)}. Nothing further was applied.`);
        results.push({ email: item.email, outcome: has("--send-invites") ? "invited (email sent)" : "created with role (no email yet)" });
        break;
      }
      case "grant-role": {
        const granted = await users.addRoles(item.descopeUserId, [ROLE]);
        if (!granted.ok) fail(`Could not grant ${item.email}: ${describe(granted.error)}. Nothing further was applied.`);
        results.push({ email: item.email, outcome: "role granted" });
        break;
      }
      case "remove-role": {
        const removed = await users.removeRoles(item.descopeUserId, [ROLE]);
        if (!removed.ok) fail(`Could not revoke ${item.email}: ${describe(removed.error)}. Nothing further was applied.`);
        await users.logoutUserByUserId(item.descopeUserId);
        results.push({ email: item.email, outcome: "role removed, sessions ended" });
        break;
      }
      default:
        results.push({ email: item.email, outcome: `skipped (${item.action})` });
    }
  }

  console.table(results);
  console.log("Applied. Run verify before relying on Descope for production access checks.");
}

async function verifyStage() {
  const { rows } = await readJson(EXPORT_FILE);
  const users = descopeUsers();
  const problems = [];

  for (const row of rows) {
    const user = await loadDescopeUser(users, row.email);
    if (row.status === "active") {
      if (!user) problems.push(`${row.email}: active in Supabase but has no Descope user`);
      else if (!holdsRole(user)) problems.push(`${row.email}: active in Supabase but lacks ${ROLE} in Descope`);
    } else if (user && holdsRole(user)) {
      problems.push(`${row.email}: revoked in Supabase but still holds ${ROLE} in Descope`);
    }
  }

  if (problems.length > 0) fail(`Verification FAILED:\n- ${problems.join("\n- ")}`);
  console.log(`Verified ${rows.length} members: Descope roles match the Supabase export for every active and revoked member.`);
}

const stages = { export: exportStage, plan: planStage, apply: applyStage, verify: verifyStage };
if (!stages[stage]) fail("Usage: migrate-memberships.mjs <export|plan|apply|verify> [--confirm] [--send-invites]");
await stages[stage]();
