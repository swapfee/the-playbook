"use client";

import { useCallback, useState } from "react";
import { useDescope } from "@descope/nextjs-sdk/client";
import { signOutEverywhereAction } from "./actions";

export function useSignOut() {
  const sdk = useDescope();
  const [pending, setPending] = useState(false);

  const signOut = useCallback(async () => {
    setPending(true);
    try {
      // Server first: it needs the session cookie to revoke every session for the user.
      await signOutEverywhereAction();
    } finally {
      await sdk.logout().catch(() => undefined);
      window.location.assign("/auth/login?notice=signed-out");
    }
  }, [sdk]);

  return { signOut, pending };
}
