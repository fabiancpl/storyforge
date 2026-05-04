export type Genre = 'horror' | 'fantasy' | 'sci-fi';

export interface GenreInfo {
  id: Genre;
  label: string;
  description: string;
  emoji: string;
  color: string;
}
export type StoryStatus = 'active' | 'completed' | 'abandoned';

export interface Keyword {
  id: string;
  label: string;
  genre: Genre;
}

export interface Chapter {
  id: string;
  storyId: string;
  number: number; // 1-5
  title: string;
  content: string; // ~1100 words
  unlockedAt: string; // ISO date
  feedback?: Feedback;
}

export interface Feedback {
  id: string;
  chapterId: string;
  rating: number; // 1-5
  text: string;
  toneHint?: string;
  submittedAt: string;
}

export interface Story {
  id: string;
  userId: string | null;
  guestToken?: string;
  genre: Genre;
  keywords: Keyword[]; // stored copy
  title: string;
  status: StoryStatus;
  currentChapter: number; // last unlocked chapter number
  nextChapterAvailableAt?: string; // ISO date, undefined if feedback not given
  startedAt: string;
  completedAt?: string;
  abandonedAt?: string;
  chapters: Chapter[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  isNewUser: boolean;
}
