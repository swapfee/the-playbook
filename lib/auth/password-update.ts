export type PasswordUpdateFailure = "expired" | "weak" | "rate" | "unavailable";

// Descope answers a password it rejects with HTTP 401 and this code, the same
// status it uses for an invalid or expired credential. Telling them apart keeps
// a rejected password from destroying the invitation it was submitted against.
const PASSWORD_POLICY_REJECTED = "E062906";
const SERVICE_UNAVAILABLE = "E061001";

export function classifyPasswordUpdateFailure(code: number | undefined, errorCode: string | undefined): PasswordUpdateFailure {
  if (code === 429) return "rate";
  if (errorCode === SERVICE_UNAVAILABLE) return "unavailable";
  if (errorCode === PASSWORD_POLICY_REJECTED) return "weak";
  if (code === 401) return "expired";
  return "weak";
}
