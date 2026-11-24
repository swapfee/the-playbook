import { useCallback, useRef, useState } from "react";
import { NAVIGATION_RECHECK_MS, TIMED_OUT_LOGIN_PATH } from "../../lib/auth/inactivity-config";
import { clearProtectedClientState } from "./use-inactivity";
import {
  isLessonId,
  type LessonId,
  type LessonResponse,
  type LoadedLessons,
  type SlideId,
} from "../lesson-types";

export type LessonState = "loading" | "failed";

type FetchResult =
  | { status: "ok"; lesson: LessonResponse }
  | { status: "denied"; redirectTo: string }
  | { status: "failed" };

async function fetchLesson(id: LessonId, signal: AbortSignal): Promise<FetchResult> {
  try {
    const response = await fetch(`/api/lessons/${id}`, {
      credentials: "same-origin",
      cache: "no-store",
      signal,
    });
    if (response.status === 401) {
      const body = (await response.json().catch(() => null)) as { error?: unknown } | null;
      return { status: "denied", redirectTo: body?.error === "timed_out" ? TIMED_OUT_LOGIN_PATH : "/auth/login" };
    }
    if (response.status === 403) return { status: "denied", redirectTo: "/auth/access-pending" };
    if (!response.ok) return { status: "failed" };

    const body = (await response.json()) as Partial<LessonResponse>;
    if (body.id !== id || typeof body.copy?.text !== "object" || typeof body.charts !== "object") {
      return { status: "failed" };
    }
    return { status: "ok", lesson: body as LessonResponse };
  } catch {
    return { status: "failed" };
  }
}

// Lessons load when opened, one request each, and stay in memory for this page session only.
export function useLessons() {
  const [lessons, setLessons] = useState<LoadedLessons>({});
  const [states, setStates] = useState<Partial<Record<LessonId, LessonState>>>({});
  const loaded = useRef<LoadedLessons>({});
  const inFlight = useRef<AbortController | null>(null);
  const closed = useRef(false);
  const lastVerified = useRef(0);

  const close = useCallback(() => {
    closed.current = true;
    inFlight.current?.abort();
    inFlight.current = null;
    loaded.current = {};
    setLessons({});
    setStates({});
  }, []);

  const open = useCallback(
    (id: SlideId) => {
      // A lesson the reader has already left is no longer worth waiting for.
      inFlight.current?.abort();
      inFlight.current = null;
      if (closed.current || !isLessonId(id)) return;

      // A lesson already in memory is still protected content: ask the server
      // again before showing it, so a timed-out or revoked member sees nothing.
      if (loaded.current[id]) {
        const now = Date.now();
        if (now - lastVerified.current < NAVIGATION_RECHECK_MS) return;
        lastVerified.current = now;
        void fetchLesson(id, new AbortController().signal).then((result) => {
          if (closed.current || result.status !== "denied") return;
          close();
          clearProtectedClientState();
          window.location.assign(result.redirectTo);
        });
        return;
      }

      const controller = new AbortController();
      inFlight.current = controller;
      setStates((current) => ({ ...current, [id]: "loading" }));

      void fetchLesson(id, controller.signal).then((result) => {
        if (controller.signal.aborted || closed.current) return;
        inFlight.current = null;

        if (result.status === "denied") {
          close();
          clearProtectedClientState();
          window.location.assign(result.redirectTo);
          return;
        }
        lastVerified.current = Date.now();
        if (result.status === "failed") {
          setStates((current) => ({ ...current, [id]: "failed" }));
          return;
        }

        loaded.current = { ...loaded.current, [id]: result.lesson } as LoadedLessons;
        setLessons(loaded.current);
        setStates((current) => {
          const { [id]: _done, ...rest } = current;
          return rest;
        });
      });
    },
    [close],
  );

  return { lessons, states, open, close };
}
