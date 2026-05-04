import { prisma } from '@/lib/prisma';
import { fromDbGenre } from '@/lib/db-helpers';
import { Story, Chapter, Feedback } from '@/lib/types';
import { Prisma } from '@prisma/client';

const storyInclude = {
  keywords: true,
  chapters: {
    include: { feedback: true },
    orderBy: { number: 'asc' as const },
  },
} satisfies Prisma.StoryInclude;

type StoryWithRelations = Prisma.StoryGetPayload<{ include: typeof storyInclude }>;

function mapFeedback(db: NonNullable<StoryWithRelations['chapters'][number]['feedback']>): Feedback {
  return {
    id: db.id,
    chapterId: db.chapterId,
    rating: db.rating,
    text: db.text,
    toneHint: db.toneHint ?? undefined,
    submittedAt: db.submittedAt.toISOString(),
  };
}

function mapChapter(db: StoryWithRelations['chapters'][number]): Chapter {
  return {
    id: db.id,
    storyId: db.storyId,
    number: db.number,
    title: db.title,
    content: db.content,
    unlockedAt: db.unlockedAt.toISOString(),
    feedback: db.feedback ? mapFeedback(db.feedback) : undefined,
  };
}

function mapStory(db: StoryWithRelations): Story {
  return {
    id: db.id,
    userId: db.userId,
    guestToken: db.guestToken ?? undefined,
    genre: fromDbGenre(db.genre),
    keywords: db.keywords.map((k) => ({
      id: k.id,
      label: k.label,
      genre: fromDbGenre(k.genre),
    })),
    title: db.title,
    status: db.status,
    currentChapter: db.currentChapter,
    nextChapterAvailableAt: db.nextChapterAvailableAt?.toISOString(),
    startedAt: db.startedAt.toISOString(),
    completedAt: db.completedAt?.toISOString(),
    abandonedAt: db.abandonedAt?.toISOString(),
    chapters: db.chapters.map(mapChapter),
  };
}

export async function getActiveStory(userId: string): Promise<Story | null> {
  const db = await prisma.story.findFirst({
    where: { userId, status: 'active' },
    include: storyInclude,
  });
  return db ? mapStory(db) : null;
}

export async function getAllStories(userId: string): Promise<Story[]> {
  const rows = await prisma.story.findMany({
    where: { userId },
    include: storyInclude,
    orderBy: { startedAt: 'desc' },
  });
  return rows.map(mapStory);
}

export async function getStoryById(
  storyId: string,
  userId: string | null,
  guestToken?: string
): Promise<Story | null> {
  if (!userId && !guestToken) return null;
  const where = userId ? { id: storyId, userId } : { id: storyId, guestToken };
  const db = await prisma.story.findFirst({ where, include: storyInclude });
  return db ? mapStory(db) : null;
}

export async function getChapterWithStory(
  storyId: string,
  chapterNum: number,
  userId: string | null,
  guestToken?: string
): Promise<{ story: Story; chapter: Chapter } | null> {
  if (!userId && !guestToken) return null;
  const where = userId ? { id: storyId, userId } : { id: storyId, guestToken };
  const db = await prisma.story.findFirst({ where, include: storyInclude });
  if (!db) return null;
  const story = mapStory(db);
  const chapter = story.chapters.find((ch) => ch.number === chapterNum);
  if (!chapter) return null;
  return { story, chapter };
}

export async function getStoryByGuestToken(guestToken: string): Promise<Story | null> {
  const db = await prisma.story.findUnique({
    where: { guestToken },
    include: storyInclude,
  });
  return db ? mapStory(db) : null;
}
