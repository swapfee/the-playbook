import { createHmac } from "node:crypto";

// Mux Data only ever sees this keyed hash, never the Descope user id, so the
// analytics can group one member's views without being able to name the member.
// Without the secret there is no safe way to derive an id, so none is sent.
export function getAnonymousViewerId(userId: string): string | null {
  const secret = process.env.MUX_VIEWER_ID_SECRET?.trim();
  if (!secret) return null;
  return createHmac("sha256", secret).update(`mux-viewer:${userId}`).digest("hex").slice(0, 32);
}
