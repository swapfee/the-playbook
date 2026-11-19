export const flows = {
  signIn: process.env.NEXT_PUBLIC_DESCOPE_SIGN_IN_FLOW_ID || "sign-in",
  invite: process.env.NEXT_PUBLIC_DESCOPE_INVITE_FLOW_ID || "invite-set-password",
  recovery: process.env.NEXT_PUBLIC_DESCOPE_RECOVERY_FLOW_ID || "reset-password",
};
