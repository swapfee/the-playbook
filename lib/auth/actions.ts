"use server";

import { cookies } from "next/headers";
import { getManagementClient } from "../descope/management";
import { SESSION_COOKIE, getSessionFromCookies } from "./session";

// Ends every session for the signed-in user on every device. The client SDK
// then clears its own local tokens.
export async function signOutEverywhereAction() {
  const session = await getSessionFromCookies();
  const management = getManagementClient();

  if (session.state === "valid" && management) {
    try {
      await management.management.user.logoutUserByUserId(session.userId);
    } catch {
      console.error("[auth] could not revoke Descope sessions during sign-out");
    }
  }

  (await cookies()).delete(SESSION_COOKIE);
}
