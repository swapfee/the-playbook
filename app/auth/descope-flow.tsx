"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Descope } from "@descope/nextjs-sdk";
import { useSession } from "@descope/nextjs-sdk/client";

type DescopeFlowProps = {
  flowId: string;
  // Only the sign-in page skips straight to the lessons. Invite and reset
  // links must run even when another account is already signed in.
  continueIfSignedIn?: boolean;
};

export default function DescopeFlow({ flowId, continueIfSignedIn = false }: DescopeFlowProps) {
  const router = useRouter();
  const { isAuthenticated, isSessionLoading } = useSession();
  const [failed, setFailed] = useState(false);

  const signedIn = continueIfSignedIn && !isSessionLoading && isAuthenticated;

  useEffect(() => {
    if (signedIn) router.replace("/");
  }, [signedIn, router]);

  if (signedIn) {
    return (
      <p className="auth-notice" role="status">
        Signing you in…
      </p>
    );
  }

  return (
    <div className="auth-flow">
      {failed ? (
        <p className="auth-error" role="alert">
          Sign-in is temporarily unavailable. Try again shortly.
        </p>
      ) : null}
      <Descope
        flowId={flowId}
        theme="dark"
        onSuccess={() => {
          router.replace("/");
          router.refresh();
        }}
        onError={() => setFailed(true)}
      />
    </div>
  );
}
