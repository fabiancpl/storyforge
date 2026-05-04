'use server';

import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { toDbGenre } from '@/lib/db-helpers';
import { Genre, Keyword } from '@/lib/types';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { Prisma } from '@prisma/client';

export async function startStory(
  genre: Genre,
  keywords: Keyword[],
  title: string,
  firstChapterTitle: string,
  firstChapterContent: string
): Promise<{ storyId: string } | { error: string }> {
  const session = await auth();
  const userId = session?.user?.id ?? null;

  if (userId) {
    const existing = await prisma.story.findFirst({
      where: { userId, status: 'active' },
      select: { id: true },
    });
    if (existing) return { error: 'You already have an active story' };

    const cooldownMs = Number(process.env.CHAPTER_COOLDOWN_MS ?? 20 * 60 * 60 * 1000);
    const cutoff = new Date(Date.now() - cooldownMs);
    const recentlyEnded = await prisma.story.findFirst({
      where: {
        userId,
        OR: [
          { status: 'abandoned', abandonedAt: { gte: cutoff } },
          { status: 'completed', completedAt: { gte: cutoff } },
        ],
      },
      select: { abandonedAt: true, completedAt: true },
      orderBy: [{ abandonedAt: 'desc' }, { completedAt: 'desc' }],
    });
    if (recentlyEnded) {
      const endedAt = recentlyEnded.completedAt ?? recentlyEnded.abandonedAt;
      if (endedAt) {
        const availableAt = new Date(endedAt.getTime() + cooldownMs);
        return { error: `cooldown:${availableAt.toISOString()}` };
      }
    }
  }

  const guestToken = userId ? null : crypto.randomUUID();

  const story = await prisma.story.create({
    data: {
      userId,
      guestToken,
      genre: toDbGenre(genre),
      title,
      keywords: {
        create: keywords.map((k) => ({ label: k.label, genre: toDbGenre(k.genre) })),
      },
      chapters: {
        create: { number: 1, title: firstChapterTitle, content: firstChapterContent },
      },
    },
    select: { id: true },
  });

  if (guestToken) {
    const cookieStore = await cookies();
    cookieStore.set('guest_story_token', guestToken, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    });
  } else {
    revalidatePath('/dashboard');
  }

  return { storyId: story.id };
}

export async function submitFeedback(
  storyId: string,
  chapterId: string,
  rating: number,
  text: string,
  toneHint?: string
): Promise<{ success: true } | { error: string }> {
  const session = await auth();
  if (!session) return { error: 'Not authenticated' };
  const userId = session.user.id;

  const story = await prisma.story.findFirst({
    where: { id: storyId, userId },
    select: { currentChapter: true, status: true },
  });
  if (!story) return { error: 'Story not found' };
  if (story.status !== 'active') return { error: 'Story is not active' };

  const isLastChapter = story.currentChapter >= 5;
  const cooldownMs = Number(process.env.CHAPTER_COOLDOWN_MS ?? 20 * 60 * 60 * 1000);
  const nextChapterAvailableAt = isLastChapter
    ? null
    : new Date(Date.now() + cooldownMs);

  await prisma.$transaction(async (tx) => {
    await tx.feedback.create({ data: { chapterId, rating, text, toneHint } });
    await tx.story.update({
      where: { id: storyId },
      data: {
        status: isLastChapter ? 'completed' : 'active',
        completedAt: isLastChapter ? new Date() : undefined,
        nextChapterAvailableAt,
        nextChapterNotifiedAt: null,
      },
    });
  });

  revalidatePath(`/story/${storyId}`);
  revalidatePath('/dashboard');
  return { success: true };
}

export async function unlockNextChapter(
  storyId: string,
  chapterTitle: string,
  chapterContent: string
): Promise<{ success: true } | { error: string }> {
  const session = await auth();
  if (!session) return { error: 'Not authenticated' };
  const userId = session.user.id;

  const story = await prisma.story.findFirst({
    where: { id: storyId, userId },
    select: { currentChapter: true, nextChapterAvailableAt: true, status: true },
  });
  if (!story) return { error: 'Story not found' };
  if (story.status !== 'active') return { error: 'Story is not active' };

  if (!story.nextChapterAvailableAt) {
    return { error: 'Submit feedback for the current chapter first' };
  }
  if (story.nextChapterAvailableAt > new Date()) {
    return { error: 'Chapter not available yet' };
  }

  const nextNum = story.currentChapter + 1;
  if (nextNum > 5) return { error: 'No more chapters available' };

  try {
    await prisma.$transaction(async (tx) => {
      await tx.chapter.create({
        data: { storyId, number: nextNum, title: chapterTitle, content: chapterContent },
      });
      await tx.story.update({
        where: { id: storyId },
        data: { currentChapter: nextNum, nextChapterAvailableAt: null },
      });
    });
  } catch (err) {
    if (!(err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002')) {
      throw err;
    }
    // Chapter already exists from a concurrent request — just navigate to it
  }

  revalidatePath(`/story/${storyId}`);
  revalidatePath('/dashboard');
  return { success: true };
}

export async function abandonStory(
  storyId: string
): Promise<{ success: true } | { error: string }> {
  const session = await auth();
  if (!session) return { error: 'Not authenticated' };
  const userId = session.user.id;

  const story = await prisma.story.findFirst({
    where: { id: storyId, userId },
    select: { status: true },
  });
  if (!story) return { error: 'Story not found' };

  await prisma.story.update({
    where: { id: storyId },
    data: { status: 'abandoned', abandonedAt: new Date(), nextChapterNotifiedAt: null },
  });

  revalidatePath(`/story/${storyId}`);
  revalidatePath('/dashboard');
  revalidatePath('/library');
  return { success: true };
}
