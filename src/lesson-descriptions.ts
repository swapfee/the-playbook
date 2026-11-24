import "server-only";

import type { LessonDescriptionBlock, LessonId } from "./lesson-types";

// Edit lesson descriptions here. They are served only through the authorized lesson API,
// and the section under a video stays hidden while a lesson's list is empty.
//
// Each lesson takes a list of blocks, in display order:
//   { type: "paragraph", text: "One short paragraph." }
//   { type: "list", items: ["First bullet", "Second bullet"] }
export const lessonDescriptions: Partial<Record<LessonId, LessonDescriptionBlock[]>> = {
  "reading-market-direction": [
    {
      type: "paragraph",
      text: "Identify bullish and bearish trends by following the sequence of swing highs and lows. You learn to recognize higher highs and higher lows in an uptrend, lower highs and lower lows in a downtrend, and equal highs that form around the same price level.",
    },
    {
      type: "paragraph",
      text: "Follow a chart example as price shifts from bullish to bearish structure, closing below a previous higher low and then forming lower highs and lower lows.",
    },
  ],
  "support-resistance": [],
  "breakout-retest": [],
  "continuation-execution": [],
};
