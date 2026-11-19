"use client";

import type { ReactNode } from "react";
import { useSignOut } from "../../lib/auth/use-sign-out";

type SignOutButtonProps = {
  className?: string;
  children: ReactNode;
};

export default function SignOutButton({ className, children }: SignOutButtonProps) {
  const { signOut, pending } = useSignOut();

  return (
    <button className={className} type="button" onClick={signOut} disabled={pending}>
      {children}
    </button>
  );
}
