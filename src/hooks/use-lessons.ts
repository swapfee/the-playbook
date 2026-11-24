import { useCallback, useRef, useState } from "react";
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
    if (response.status === 401) return { status: "denied", redirectTo: "/auth/login" };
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
      if (closed.current || !isLessonId(id) || loaded.current[id]) return;

      const controller = new AbortController();
      inFlight.current = controller;
      setStates((current) => ({ ...current, [id]: "loading" }));

      void fetchLesson(id, controller.signal).then((result) => {
        if (controller.signal.aborted || closed.current) return;
        inFlight.current = null;

        if (result.status === "denied") {
          close();
          window.location.assign(result.redirectTo);
          return;
        }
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
