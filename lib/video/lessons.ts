type BunnyLessonSource = { libraryId: string; videoId: string };

const lessons: Record<string, BunnyLessonSource> = {
  "reading-market-direction": {
    libraryId: "814230",
    videoId: "dcc85f3a-3bdb-46a3-a564-66f0329844a2",
  },
};

export function getLessonSource(lessonId: string): BunnyLessonSource | null {
  return Object.hasOwn(lessons, lessonId) ? lessons[lessonId] : null;
}
