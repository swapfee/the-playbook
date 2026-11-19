"use client";

import { useEffect, useRef, useState } from "react";
import useSWR from "swr";

const BUNNY_ORIGIN = "https://player.mediadelivery.net";

type BunnyLessonProps = {
  lessonId: string;
  active: boolean;
  label: string;
};

async function fetchEmbedUrl(path: string): Promise<string> {
  const response = await fetch(path, { credentials: "same-origin" });
  if (!response.ok) throw new Error(String(response.status));
  const body = (await response.json()) as { url?: unknown };
  if (typeof body.url !== "string" || !body.url.startsWith(`${BUNNY_ORIGIN}/embed/`)) {
    throw new Error("invalid");
  }
  return body.url;
}

function pausePlayer(frame: HTMLIFrameElement | null) {
  frame?.contentWindow?.postMessage(
    JSON.stringify({ context: "player.js", version: "0.0.10", method: "pause" }),
    BUNNY_ORIGIN,
  );
}

export default function BunnyLesson({ lessonId, active, label }: BunnyLessonProps) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [hasBeenActive, setHasBeenActive] = useState(false);

  // Keep the signed URL stable once loaded so the iframe never reloads mid-lesson.
  const {
    data: embedUrl,
    error,
    mutate,
  } = useSWR(hasBeenActive ? `/api/video/${lessonId}` : null, fetchEmbedUrl, {
    revalidateIfStale: false,
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    shouldRetryOnError: false,
  });

  useEffect(() => {
    if (active) setHasBeenActive(true);
  }, [active]);

  useEffect(() => {
    if (!active) pausePlayer(frameRef.current);
  }, [active]);

  return (
    <div className="video-lesson__player" role="group" aria-label={label}>
      {embedUrl ? (
        <iframe
          ref={frameRef}
          src={embedUrl}
          title={label}
          loading="lazy"
          allow="accelerometer; gyroscope; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : null}
      {error ? (
        <div className="video-lesson__status" role="alert">
          <p>This video could not be loaded.</p>
          <button type="button" onClick={() => void mutate()}>
            Try again
          </button>
        </div>
      ) : null}
    </div>
  );
}
