import { getManagementClient } from "../descope/management";

// The only thing that makes someone a member. It is assigned by the owner's
// invite or grant (scripts/manage-access.mjs) and removed by revoke. Signing
// up or signing in never assigns it.
export const MEMBER_ROLE = "playbook_member";

export type MembershipState = "member" | "not-member" | "unavailable";

export function hasMemberRole(roles: readonly string[]) {
  return roles.includes(MEMBER_ROLE);
}

// Reads the user's current role and status straight from Descope, so a
// revocation takes effect immediately instead of when the session token expires.
export async function getLiveMembership(userId: string): Promise<MembershipState> {
  const client = getManagementClient();
  if (!client) return "unavailable";

  try {
    const response = await client.management.user.loadByUserId(userId);
    if (!response.ok) return response.code === 404 ? "not-member" : "unavailable";

    const user = response.data;
    if (!user) return "unavailable";
    if (user.status !== "enabled") return "not-member";
    return hasMemberRole(user.roleNames ?? []) ? "member" : "not-member";
  } catch {
    return "unavailable";
  }
}
