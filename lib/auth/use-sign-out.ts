"use client";

import { useCallback, useState } from "react";
import { signOutEverywhereAction } from "./actions";

export function useSignOut() {
  const [pending, setPending] = useState(false);

  const signOut = useCallback(async () => {
    setPending(true);
    try {
      await signOutEverywhereAction();
    } finally {
      window.location.assign("/auth/login?notice=signed-out");
    }
  }, []);

  return { signOut, pending };
}
