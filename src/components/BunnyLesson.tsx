"use client";

import { useEffect, useRef, useState } from "react";

const BUNNY_ORIGIN = "https://player.mediadelivery.net";

type BunnyLessonProps = {
  libraryId: string;
  videoId: string;
  active: boolean;
  label: string;
};

function embedUrl(libraryId: string, videoId: string) {
  const params = new URLSearchParams({
    autoplay: "false",
    loop: "false",
    muted: "false",
    preload: "false",
    responsive: "true",
  });
  return `${BUNNY_ORIGIN}/embed/${libraryId}/${videoId}?${params}`;
}

function pausePlayer(frame: HTMLIFrameElement | null) {
  frame?.contentWindow?.postMessage(
    JSON.stringify({ context: "player.js", version: "0.0.10", method: "pause" }),
    BUNNY_ORIGIN,
  );
}

export default function BunnyLesson({ libraryId, videoId, active, label }: BunnyLessonProps) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [hasBeenActive, setHasBeenActive] = useState(false);

  useEffect(() => {
    if (active) setHasBeenActive(true);
  }, [active]);

  useEffect(() => {
    if (!active) pausePlayer(frameRef.current);
  }, [active]);

  return (
    <div className="video-lesson__player" role="group" aria-label={label}>
      {hasBeenActive ? (
        <iframe
          ref={frameRef}
          src={embedUrl(libraryId, videoId)}
          title={label}
          loading="lazy"
          allow="accelerometer; gyroscope; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : null}
    </div>
  );
}
