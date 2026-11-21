// Lesson id -> the environment variable holding that lesson's signed Mux playback ID.
// The mapping stays on the server; the browser only ever sends a lesson id.
const lessonPlaybackIdVars: Record<string, string> = {
  "reading-market-direction": "MUX_PLAYBACK_ID_READING_MARKET_DIRECTION",
};

export function getLessonPlaybackId(lessonId: string): string | null {
  if (!Object.hasOwn(lessonPlaybackIdVars, lessonId)) return null;
  const playbackId = process.env[lessonPlaybackIdVars[lessonId]]?.trim();
  return playbackId ? playbackId : null;
}

export function isKnownLesson(lessonId: string): boolean {
  return Object.hasOwn(lessonPlaybackIdVars, lessonId);
}
