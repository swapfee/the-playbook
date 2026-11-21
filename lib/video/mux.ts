import { createPrivateKey, sign, type KeyObject } from "node:crypto";

// Mux needs a separate token per audience: video stream, poster image, storyboard.
type MuxAudience = "v" | "t" | "s";

// Long enough for a 35-minute lesson plus long pauses; the player renews it
// before it lapses, so a short lifetime is safe and a leaked token dies quickly.
export const TOKEN_TTL_SECONDS = 2 * 60 * 60;

export type MuxPlaybackTokens = {
  playbackId: string;
  expiresAt: number;
  tokens: { playback: string; poster: string; storyboard: string };
};

function loadPrivateKey(raw: string): KeyObject {
  // Mux returns the key base64-encoded; accept a plain PEM too.
  const pem = raw.includes("BEGIN") ? raw.replace(/\\n/g, "\n") : Buffer.from(raw, "base64").toString("utf8");
  return createPrivateKey(pem);
}

function base64Url(input: Buffer | string) {
  return Buffer.from(input).toString("base64url");
}

function signToken(
  playbackId: string,
  audience: MuxAudience,
  expiresAt: number,
  keyId: string,
  key: KeyObject,
  restrictionId?: string,
) {
  const header = base64Url(JSON.stringify({ alg: "RS256", typ: "JWT", kid: keyId }));
  // The restriction travels inside the signed token, so the browser cannot strip it.
  const payload = base64Url(
    JSON.stringify({
      sub: playbackId,
      aud: audience,
      exp: expiresAt,
      kid: keyId,
      ...(restrictionId ? { playback_restriction_id: restrictionId } : {}),
    }),
  );
  const signature = sign("RSA-SHA256", Buffer.from(`${header}.${payload}`), key);
  return `${header}.${payload}.${base64Url(signature)}`;
}

export function signPlaybackTokens(
  playbackId: string,
  keyId: string,
  privateKey: string,
  restrictionId?: string,
): MuxPlaybackTokens {
  const key = loadPrivateKey(privateKey);
  const expiresAt = Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS;
  return {
    playbackId,
    expiresAt,
    tokens: {
      playback: signToken(playbackId, "v", expiresAt, keyId, key, restrictionId),
      poster: signToken(playbackId, "t", expiresAt, keyId, key, restrictionId),
      storyboard: signToken(playbackId, "s", expiresAt, keyId, key, restrictionId),
    },
  };
}
