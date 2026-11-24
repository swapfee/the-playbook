"use client";

import type { ReactNode } from "react";
import type { LessonState } from "../hooks/use-lessons";
import LiquidWaveSpinner from "./ui/spinner-10";
import type { LessonId, LessonResponse, PresentationShell, SlideId } from "../lesson-types";

type LessonSectionProps<K extends LessonId> = {
  id: K;
  className: string;
  titleId: string;
  active: boolean;
  lesson: LessonResponse<K> | undefined;
  state: LessonState | "idle";
  label: string;
  nav: PresentationShell["nav"];
  previousId: SlideId;
  nextId: SlideId | null;
  onNavigate: (id: SlideId) => void;
  onRetry: (id: SlideId) => void;
  children: (lesson: LessonResponse<K>) => ReactNode;
};

// Renders a lesson's slide once its content has loaded. Until then it shows a compact
// status and the same Previous / Contents / Next controls, so the reader is never stuck.
export default function LessonSection<K extends LessonId>({
  id,
  className,
  titleId,
  active,
  lesson,
  state,
  label,
  nav,
  previousId,
  nextId,
  onNavigate,
  onRetry,
  children,
}: LessonSectionProps<K>) {
  return (
    <section
      id={id}
      className={`slide ${className} ${active ? "slide--active" : ""}`}
      aria-hidden={!active}
      aria-labelledby={lesson ? titleId : undefined}
      aria-label={lesson ? undefined : label}
      aria-busy={!lesson && state === "loading"}
    >
      {lesson ? (
        children(lesson)
      ) : (
        <>
          {state === "loading" ? (
            <div className="lesson-pending lesson-pending--wave" role="status">
              <span className="sr-only">Loading lesson</span>
              <LiquidWaveSpinner size="md" aria-hidden="true" />
            </div>
          ) : null}
          {state === "failed" ? (
            <div className="lesson-pending" role="alert">
              <span>This lesson could not be loaded.</span>
              <button className="back-control" type="button" onClick={() => onRetry(id)}>
                <span>Try again</span>
              </button>
            </div>
          ) : null}
          <footer className="lesson-footer">
            <div className="lesson-footer__group">
              <button className="back-control" type="button" onClick={() => onNavigate(previousId)}>
                <span aria-hidden="true">{nav.back}</span>
                <span>{nav.previous}</span>
              </button>
              <button className="back-control" type="button" onClick={() => onNavigate("contents")}>
                <span>{nav.contents}</span>
              </button>
            </div>
            <button
              className="next-control"
              type="button"
              disabled={!nextId}
              onClick={() => nextId && onNavigate(nextId)}
            >
              <span>{nav.next}</span>
              <span aria-hidden="true">{nav.forward}</span>
            </button>
          </footer>
        </>
      )}
    </section>
  );
}
