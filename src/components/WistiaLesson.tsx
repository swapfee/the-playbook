"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { loadWistia, swatchUrl } from "../lib/wistia";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "wistia-player": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        "media-id": string;
        aspect?: string;
      };
    }
  }
}

type WistiaPlayerElement = HTMLElement & { pause?: () => unknown };

type WistiaLessonProps = {
  mediaId: string;
  active: boolean;
  label: string;
};

function pausePlayer(player: WistiaPlayerElement | null) {
  if (typeof player?.pause !== "function") return;
  try {
    void Promise.resolve(player.pause()).catch(() => undefined);
  } catch {
    // The player is not ready yet, so nothing is playing.
  }
}

export default function WistiaLesson({ mediaId, active, label }: WistiaLessonProps) {
  const playerRef = useRef<WistiaPlayerElement>(null);
  const [hasBeenActive, setHasBeenActive] = useState(false);

  useEffect(() => {
    if (active) setHasBeenActive(true);
  }, [active]);

  useEffect(() => {
    if (hasBeenActive) loadWistia(mediaId);
  }, [hasBeenActive, mediaId]);

  useEffect(() => {
    if (!active) pausePlayer(playerRef.current);
  }, [active]);

  useEffect(() => {
    const player = playerRef.current;
    return () => pausePlayer(player);
  }, [hasBeenActive]);

  return (
    <div
      className="video-lesson__player"
      role="group"
      aria-label={label}
      style={{ "--wistia-swatch": `url("${swatchUrl(mediaId)}")` } as CSSProperties}
    >
      {hasBeenActive ? (
        <wistia-player
          ref={playerRef}
          media-id={mediaId}
          aspect={String(16 / 9)}
        />
      ) : null}
    </div>
  );
}
