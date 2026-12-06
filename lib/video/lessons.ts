// Lesson id -> the signed Mux playback ID of that lesson's video. Signed playback IDs are
// not secrets: without a token minted server-side for a verified member they play nothing.
// The mapping stays on the server; the browser only ever sends a lesson id.
const lessonPlaybackIds: Record<string, string> = {
  "support-resistance": "B215UWp2chnAJ30201hJimzQ01FZ01PtyLon4E1Q00kYIcjI",
  "breakout-retest": "cVxOwf6G5ePTPzWNOsx6aBVW94dNY7PZUu3FziGVnOY",
  "continuation-execution": "YGaHiYmKTC9pgCqjMmq9zWP2gXMfsrfp7boCetv1owE",
  "bullish-bearish": "dswXRkNliDLLw02chvIFMHdQ17P00rx1rzKisDcLhs900s",
  "long-short": "g3ByETFQEGpIA7ppPMAPyMtogINpNq500zwc38XP4RSo",
  backtesting: "cu800r00T8hk5DJ3aDZ7UztlUx01JrvwJLZbtFEIkf2Ezw",
};

// Stable analytics titles, kept apart from the slide copy so a wording or language
// change never splits one lesson into two in Mux Data.
const lessonTitles: Record<string, string> = {
  "support-resistance": "Support & Resistance",
  "breakout-retest": "Breakout Retest",
  "continuation-execution": "Continuation & Execution",
  "bullish-bearish": "Bullish & Bearish",
  "long-short": "Long & Short",
  backtesting: "Backtesting & Trade Journal",
};

export function getLessonTitle(lessonId: string): string | null {
  return Object.hasOwn(lessonTitles, lessonId) ? lessonTitles[lessonId] : null;
}

export function getLessonPlaybackId(lessonId: string): string | null {
  return Object.hasOwn(lessonPlaybackIds, lessonId) ? lessonPlaybackIds[lessonId] : null;
}

export function isKnownLesson(lessonId: string): boolean {
  return Object.hasOwn(lessonPlaybackIds, lessonId);
}
