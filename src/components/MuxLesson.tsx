"use client";

import "@videojs/react/video/skin.css";
import { MuxData } from "@videojs/react/extensions/mux-data";
import { MuxVideo } from "@videojs/react/media/mux-video";
import { VideoPlayer, VideoSkin } from "@videojs/react/video";
import { useEffect, useMemo, useRef } from "react";
import useSWR from "swr";
import { ACTIVITY_EVENT, SESSION_CHECK_EVENT } from "../../lib/auth/inactivity-config";

type MuxLessonProps = {
  lessonId: string;
  active: boolean;
  label: string;
};

type PlaybackGrant = {
  playbackId: string;
  expiresAt: number;
  tokens: { playback: string; poster: string; storyboard: string };
  title?: string;
  viewerId?: string;
};

// Mux Data environment keys are public by design: they ship to the browser and only allow sending data.
const MUX_DATA_ENV_KEY = "n5hsiiqm6crsk6b6r2l4fp94l";
const MUX_DATA_PLAYER_NAME = "playbook-lesson-player";
const MUX_DATA_VIDEO_SERIES = "The Playbook";

// Renew this long before expiry so segment requests never see an expired token.
const RENEW_BEFORE_EXPIRY_MS = 10 * 60 * 1000;
const RETRY_AFTER_FAILURE_MS = 15 * 1000;

async function fetchGrant(path: string): Promise<PlaybackGrant> {
  const response = await fetch(path, { credentials: "same-origin", cache: "no-store" });
  if (response.status === 401 || response.status === 403) {
    // Let the session guard ask the server whether the session has ended.
    window.dispatchEvent(new Event(SESSION_CHECK_EVENT));
  }
  if (!response.ok) throw new Error(String(response.status));
  const body = (await response.json()) as Partial<PlaybackGrant>;
  const tokens = body.tokens;
  if (
    typeof body.playbackId !== "string" ||
    typeof body.expiresAt !== "number" ||
    typeof tokens?.playback !== "string" ||
    typeof tokens.poster !== "string" ||
    typeof tokens.storyboard !== "string"
  ) {
    throw new Error("invalid");
  }
  return {
    playbackId: body.playbackId,
    expiresAt: body.expiresAt,
    tokens: { playback: tokens.playback, poster: tokens.poster, storyboard: tokens.storyboard },
    title: typeof body.title === "string" ? body.title : undefined,
    viewerId: typeof body.viewerId === "string" ? body.viewerId : undefined,
  };
}

function msUntilRenewal(grant: PlaybackGrant) {
  return grant.expiresAt * 1000 - Date.now() - RENEW_BEFORE_EXPIRY_MS;
}

// Playback only counts as activity while media time is genuinely moving forward
// at about real-time speed. Paused, ended, buffering, seeking, or stalled video
// reports nothing, so it can never keep a session alive.
const PLAYBACK_REPORT_INTERVAL_MS = 1000;
const PLAYBACK_SLACK_SECONDS = 0.75;

type PlaybackBaseline = { time: number; at: number; reportedAt: number };

export default function MuxLesson({ lessonId, active, label }: MuxLessonProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hasBeenActive = useRef(false);
  const resume = useRef({ time: 0, playing: false });
  const renewedToken = useRef<string | null>(null);
  const playback = useRef<PlaybackBaseline>({ time: 0, at: 0, reportedAt: 0 });

  if (active) hasBeenActive.current = true;

  const {
    data: grant,
    error,
    mutate,
  } = useSWR(hasBeenActive.current ? `/api/video/${lessonId}` : null, fetchGrant, {
    revalidateIfStale: false,
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    shouldRetryOnError: false,
    refreshInterval: (latest) => (latest ? Math.max(RETRY_AFTER_FAILURE_MS, msUntilRenewal(latest)) : 0),
  });

  const source = useMemo(
    () =>
      grant && {
        playbackId: grant.playbackId,
        playback: { token: grant.tokens.playback },
        poster: { token: grant.tokens.poster },
        storyboard: { token: grant.tokens.storyboard },
      },
    [grant],
  );

  // Keyed on the values, not the grant, so a token renewal never hands Mux Data a new object.
  const title = grant?.title;
  const viewerId = grant?.viewerId;
  const analytics = useMemo(
    () => ({
      player_name: MUX_DATA_PLAYER_NAME,
      video_title: title ?? label,
      video_series: MUX_DATA_VIDEO_SERIES,
      video_stream_type: "on-demand" as const,
      ...(viewerId ? { viewer_user_id: viewerId } : {}),
    }),
    [title, viewerId, label],
  );

  useEffect(() => {
    if (!active) videoRef.current?.pause();
  }, [active]);

  // Timers pause in hidden tabs, so check on return whether the token needs renewing.
  useEffect(() => {
    if (!grant) return;
    const renewIfDue = () => {
      if (document.visibilityState === "visible" && msUntilRenewal(grant) <= 0) void mutate();
    };
    document.addEventListener("visibilitychange", renewIfDue);
    return () => document.removeEventListener("visibilitychange", renewIfDue);
  }, [grant, mutate]);

  // A renewed token is a new stream URL, so put the viewer back where they were.
  useEffect(() => {
    const token = grant?.tokens.playback ?? null;
    if (!token) return;
    const previous = renewedToken.current;
    renewedToken.current = token;
    const video = videoRef.current;
    if (!previous || previous === token || !video) return;

    const { time, playing } = resume.current;
    const restore = () => {
      video.currentTime = time;
      if (playing) void video.play().catch(() => undefined);
    };
    video.addEventListener("loadedmetadata", restore, { once: true });
    return () => video.removeEventListener("loadedmetadata", restore);
  }, [grant]);

  return (
    <div className="video-lesson__player" role="group" aria-label={label}>
      {source ? (
        <VideoPlayer>
          <VideoSkin className="video-lesson__skin">
            <MuxVideo
              ref={videoRef}
              source={source}
              playsInline
              crossOrigin="anonymous"
              onTimeUpdate={(event) => {
                const video = event.currentTarget;
                if (!video.seeking) resume.current.time = video.currentTime;

                const now = performance.now();
                const baseline = playback.current;
                const moving = !video.paused && !video.ended && !video.seeking && video.readyState >= 3;
                const advanced = video.currentTime - baseline.time;
                const elapsedSeconds = (now - baseline.at) / 1000;
                const realTime =
                  advanced > 0 && advanced <= elapsedSeconds * Math.max(video.playbackRate, 1) + PLAYBACK_SLACK_SECONDS;

                let reportedAt = baseline.reportedAt;
                if (moving && realTime && now - reportedAt >= PLAYBACK_REPORT_INTERVAL_MS) {
                  window.dispatchEvent(new Event(ACTIVITY_EVENT));
                  reportedAt = now;
                }
                playback.current = { time: video.currentTime, at: now, reportedAt };
              }}
              onPlaying={(event) => {
                playback.current = { ...playback.current, time: event.currentTarget.currentTime, at: performance.now() };
              }}
              onSeeked={(event) => {
                playback.current = { ...playback.current, time: event.currentTarget.currentTime, at: performance.now() };
              }}
              onWaiting={(event) => {
                playback.current = { ...playback.current, time: event.currentTarget.currentTime, at: performance.now() };
              }}
              onPlay={(event) => {
                resume.current.playing = true;
                // Two videos can share a slide; never let them play over each other.
                const playing = event.currentTarget;
                document.querySelectorAll<HTMLVideoElement>(".video-lesson__player video").forEach((other) => {
                  if (other !== playing) other.pause();
                });
              }}
              onPause={() => {
                resume.current.playing = false;
              }}
            />
            <MuxData envKey={MUX_DATA_ENV_KEY} metadata={analytics} />
          </VideoSkin>
        </VideoPlayer>
      ) : null}
      {error && !grant ? (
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
