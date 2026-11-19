import "server-only";
import DescopeClient from "@descope/node-sdk";

let cachedClient: ReturnType<typeof DescopeClient> | undefined;

export function getManagementClient() {
  const projectId = process.env.NEXT_PUBLIC_DESCOPE_PROJECT_ID;
  const managementKey = process.env.DESCOPE_MANAGEMENT_KEY;
  if (!projectId || !managementKey) return null;

  cachedClient ??= DescopeClient({ projectId, managementKey });
  return cachedClient;
}
