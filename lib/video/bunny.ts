import { createHash } from "node:crypto";

const BUNNY_ORIGIN = "https://player.mediadelivery.net";
const EMBED_LIFETIME_SECONDS = 2 * 60 * 60;

export function signedEmbedUrl(
  libraryId: string,
  videoId: string,
  tokenKey: string,
  nowSeconds = Math.floor(Date.now() / 1000),
) {
  const expires = nowSeconds + EMBED_LIFETIME_SECONDS;
  const token = createHash("sha256").update(`${tokenKey}${videoId}${expires}`).digest("hex");

  const params = new URLSearchParams({
    token,
    expires: String(expires),
    autoplay: "false",
    loop: "false",
    muted: "false",
    preload: "false",
    responsive: "true",
  });
  return `${BUNNY_ORIGIN}/embed/${libraryId}/${videoId}?${params}`;
}
