#!/usr/bin/env node
// Owner-only membership tool. Membership is the Descope role `playbook_member`; this script
// is the only code that assigns or removes it. Run with the owner environment loaded, e.g.
//   node --env-file=.env.owner scripts/manage-access.mjs invite person@example.com
// Never expose DESCOPE_MANAGEMENT_KEY to the web app's public environment.
import DescopeClient from "@descope/node-sdk";

const ROLE = "playbook_member";

const USAGE = `Usage: manage-access.mjs <command> [email]

  setup             Create the ${ROLE} role in Descope if it does not exist
  invite  <email>   Invite a new person: creates the Descope user with the role and emails the invitation
  grant   <email>   Give the role to an existing, email-verified Descope user (no email sent)
  revoke  <email>   Remove the role and end every session for that user
  status  <email>   Show the user's role and Descope state
  list              List everyone who currently holds the role`;

function fail(message) {
  console.error(message);
  process.exit(1);
}

function describe(error) {
  if (!error) return "unknown error";
  return error.message ?? error.errorDescription ?? JSON.stringify(error);
}

const projectId = process.env.NEXT_PUBLIC_DESCOPE_PROJECT_ID;
const managementKey = process.env.DESCOPE_MANAGEMENT_KEY;
const inviteUrl = process.env.DESCOPE_INVITE_URL;
const approvedOrigins = (process.env.DESCOPE_APPROVED_INVITE_ORIGINS ?? "https://orderfilled.info")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

if (!projectId || !managementKey) {
  fail("Set NEXT_PUBLIC_DESCOPE_PROJECT_ID and DESCOPE_MANAGEMENT_KEY in the owner environment.");
}

const management = DescopeClient({ projectId, managementKey }).management;
const users = management.user;

const [command, rawEmail] = process.argv.slice(2);

function normalizeEmail(value) {
  const email = (value ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail(`"${value ?? ""}" is not a valid email address.\n\n${USAGE}`);
  return email;
}

async function loadUser(email) {
  const response = await users.load(email);
  if (response.ok) return response.data;
  if (response.code === 404 || /not found/i.test(response.error?.errorDescription ?? "")) return null;
  fail(`Could not look up ${email} in Descope: ${describe(response.error)}`);
}

const holdsRole = (user) => (user.roleNames ?? []).includes(ROLE);

function requireApprovedInviteUrl() {
  if (!inviteUrl) fail("Set DESCOPE_INVITE_URL to the full invitation page URL, e.g. https://orderfilled.info/auth/invite.");
  let origin;
  try {
    origin = new URL(inviteUrl).origin;
  } catch {
    fail("DESCOPE_INVITE_URL is not a valid URL.");
  }
  if (!approvedOrigins.includes(origin)) {
    fail(
      `Refusing to send invitations that point at ${origin}. Approved origins: ${approvedOrigins.join(", ")}. ` +
        "Preview and local origins stay out of production invitations unless listed in DESCOPE_APPROVED_INVITE_ORIGINS.",
    );
  }
  return inviteUrl;
}

async function setup() {
  const roles = await management.role.loadAll();
  if (!roles.ok) fail(`Could not read Descope roles: ${describe(roles.error)}`);
  if (roles.data.some((role) => role.name === ROLE)) {
    console.log(`Role ${ROLE} already exists.`);
    return;
  }
  const created = await management.role.create(ROLE, "Paid or invited Playbook member. Assigned only by the owner.");
  if (!created.ok) fail(`Could not create role ${ROLE}: ${describe(created.error)}`);
  console.log(`Created role ${ROLE}.`);
}

async function invite(email) {
  const existing = await loadUser(email);
  if (existing) {
    fail(
      holdsRole(existing)
        ? `${email} is already a member.`
        : `${email} already has a Descope account. If they should have access, run "grant ${email}".`,
    );
  }

  const url = requireApprovedInviteUrl();
  const response = await users.invite(email, { email, roles: [ROLE], inviteUrl: url, sendMail: true });
  if (!response.ok) fail(`Descope could not create the invitation: ${describe(response.error)}`);
  console.log(`Invitation sent to ${email}. Descope user ${response.data.userId} holds ${ROLE}.`);
}

async function grant(email) {
  const user = await loadUser(email);
  if (!user) fail(`${email} has no Descope account. Use "invite" for new people.`);
  if (holdsRole(user)) fail(`${email} is already a member.`);
  if (!user.verifiedEmail) fail(`${email} has not verified their email in Descope, so access cannot be granted yet.`);
  if (user.status !== "enabled") fail(`${email} is ${user.status} in Descope. Resolve that first.`);

  const response = await users.addRoles(user.userId, [ROLE]);
  if (!response.ok) fail(`Could not grant ${ROLE}: ${describe(response.error)}`);
  console.log(`Granted ${ROLE} to ${email} (Descope user ${user.userId}).`);
}

async function revoke(email) {
  const user = await loadUser(email);
  if (!user) fail(`${email} has no Descope account.`);

  // Role first: the app denies access on the very next request once this succeeds.
  if (holdsRole(user)) {
    const removed = await users.removeRoles(user.userId, [ROLE]);
    if (!removed.ok) fail(`Could not remove ${ROLE} from ${email}: ${describe(removed.error)}. Nothing was changed.`);
  }

  const loggedOut = await users.logoutUserByUserId(user.userId);
  if (!loggedOut.ok) {
    fail(
      `${ROLE} is removed from ${email}, but ending their sessions failed (${describe(loggedOut.error)}). ` +
        `Re-run "revoke ${email}" to retry.`,
    );
  }

  const after = await loadUser(email);
  if (after && holdsRole(after)) fail(`${email} still holds ${ROLE} after revocation. Check Descope manually.`);
  console.log(`Revoked ${email}: ${ROLE} removed and every session ended.`);
}

async function status(email) {
  const user = await loadUser(email);
  console.log(
    JSON.stringify(
      user
        ? {
            email,
            userId: user.userId,
            status: user.status,
            verifiedEmail: Boolean(user.verifiedEmail),
            roles: user.roleNames ?? [],
            isMember: holdsRole(user) && user.status === "enabled",
          }
        : { email, descopeUser: null, isMember: false },
      null,
      2,
    ),
  );
}

async function list() {
  const members = [];
  for (let page = 0; ; page += 1) {
    const response = await users.searchAll([], [ROLE], 100, page);
    if (!response.ok) fail(`Could not list members: ${describe(response.error)}`);
    members.push(...response.data);
    if (response.data.length < 100) break;
  }
  console.table(members.map((user) => ({ email: user.email, status: user.status, userId: user.userId })));
  console.log(`${members.length} member(s) hold ${ROLE}.`);
}

switch (command) {
  case "setup":
    await setup();
    break;
  case "invite":
    await invite(normalizeEmail(rawEmail));
    break;
  case "grant":
    await grant(normalizeEmail(rawEmail));
    break;
  case "revoke":
    await revoke(normalizeEmail(rawEmail));
    break;
  case "status":
    await status(normalizeEmail(rawEmail));
    break;
  case "list":
    await list();
    break;
  default:
    fail(USAGE);
}
