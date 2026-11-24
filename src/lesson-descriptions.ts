import "server-only";

import type { LessonDescriptionBlock, LessonId } from "./lesson-types";

// Edit lesson descriptions here. They are served only through the authorized lesson API,
// and the section under a video stays hidden while a lesson's list is empty.
//
// Each lesson takes a list of blocks, in display order:
//   { type: "paragraph", text: "One short paragraph." }
//   { type: "list", items: ["First bullet", "Second bullet"] }
export const lessonDescriptions: Partial<Record<LessonId, LessonDescriptionBlock[]>> = {
  "reading-market-direction": [],
  "support-resistance": [],
  "breakout-retest": [],
  "continuation-execution": [],
};
