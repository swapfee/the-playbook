// Lesson id -> the environment variable holding that lesson's signed Mux playback ID.
// The mapping stays on the server; the browser only ever sends a lesson id.
const lessonPlaybackIdVars: Record<string, string> = {
  "reading-market-direction": "MUX_PLAYBACK_ID_READING_MARKET_DIRECTION",
  "support-resistance": "MUX_PLAYBACK_ID_SUPPORT_RESISTANCE",
};

// Stable analytics titles, kept apart from the slide copy so a wording or language
// change never splits one lesson into two in Mux Data.
const lessonTitles: Record<string, string> = {
  "reading-market-direction": "Reading Market Direction",
  "support-resistance": "Support & Resistance",
};

export function getLessonTitle(lessonId: string): string | null {
  return Object.hasOwn(lessonTitles, lessonId) ? lessonTitles[lessonId] : null;
}

export function getLessonPlaybackId(lessonId: string): string | null {
  if (!Object.hasOwn(lessonPlaybackIdVars, lessonId)) return null;
  const playbackId = process.env[lessonPlaybackIdVars[lessonId]]?.trim();
  return playbackId ? playbackId : null;
}

export function isKnownLesson(lessonId: string): boolean {
  return Object.hasOwn(lessonPlaybackIdVars, lessonId);
}
