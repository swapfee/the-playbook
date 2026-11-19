import DescopeClient from "@descope/node-sdk";
import { DEFAULT_PASSWORD_POLICY, type PasswordPolicy } from "../auth/password-policy";

// Public-API client: it holds only the project ID, never the management key, so
// it is safe in the proxy. Management calls live in ./management.ts.
let cachedClient: ReturnType<typeof DescopeClient> | undefined;

export function getAuthClient() {
  const projectId = process.env.NEXT_PUBLIC_DESCOPE_PROJECT_ID;
  if (!projectId) return null;

  cachedClient ??= DescopeClient({ projectId });
  return cachedClient;
}

export async function getPasswordPolicy(): Promise<PasswordPolicy> {
  const sdk = getAuthClient();
  if (!sdk) return DEFAULT_PASSWORD_POLICY;

  try {
    const response = await sdk.password.policy();
    if (!response.ok || !response.data) return DEFAULT_PASSWORD_POLICY;
    const { minLength, lowercase, uppercase, number, nonAlphanumeric } = response.data;
    return { minLength, lowercase, uppercase, number, nonAlphanumeric };
  } catch {
    return DEFAULT_PASSWORD_POLICY;
  }
}
