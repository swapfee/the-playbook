export const AUTH_DESTINATIONS = ["/", "/auth/setup-password", "/auth/reset-password"] as const;
export type AuthDestination = (typeof AUTH_DESTINATIONS)[number];

export function safeAuthDestination(
  value: string | null,
  fallback: AuthDestination = "/",
): AuthDestination {
  return AUTH_DESTINATIONS.includes(value as AuthDestination)
    ? (value as AuthDestination)
    : fallback;
}

export function authCallbackUrl(destination: AuthDestination): string {
  const configuredPreviewRedirect = process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  const isProductionDeployment = process.env.VERCEL_ENV === "production";
  const base = isProductionDeployment
    ? siteUrl
      ? new URL("/auth/callback", siteUrl).toString()
      : null
    : (configuredPreviewRedirect ??
      (siteUrl
        ? new URL("/auth/callback", siteUrl).toString()
        : "http://localhost:8443/auth/callback"));

  if (!base) throw new Error("NEXT_PUBLIC_SITE_URL is required for production auth redirects.");

  const callback = new URL(base);
  callback.searchParams.set("next", destination);
  return callback.toString();
}
