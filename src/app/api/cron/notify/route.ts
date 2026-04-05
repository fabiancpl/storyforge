import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendNextChapterReady, sendNewStoryReady } from '@/lib/whatsapp';

// Vercel automatically injects CRON_SECRET and sends it as
// "Authorization: Bearer <secret>" on cron-triggered requests.
// Set this env var manually for local/non-Vercel testing.
function isAuthorized(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const auth = req.headers.get('authorization');
  return auth === `Bearer ${secret}`;
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? '';
  const cooldownMs = Number(process.env.CHAPTER_COOLDOWN_MS ?? 20 * 60 * 60 * 1000);
  const now = new Date();
  const cooldownCutoff = new Date(now.getTime() - cooldownMs);

  let chaptersSent = 0;
  let newStoriesSent = 0;
  const errors: string[] = [];

  // ── 1. Next-chapter notifications ────────────────────────────────────────
  // Active stories whose cooldown has expired and haven't been notified yet.
  const chapterCandidates = await prisma.story.findMany({
    where: {
      status: 'active',
      nextChapterAvailableAt: { lte: now },
      nextChapterNotifiedAt: null,
      user: { phone: { not: null } },
    },
    select: {
      id: true,
      title: true,
      currentChapter: true,
      user: { select: { id: true, phone: true } },
    },
  });

  for (const story of chapterCandidates) {
    const phone = story.user.phone!;
    const nextChapter = story.currentChapter + 1;
    const storyUrl = `${appUrl}/story/${story.id}`;

    try {
      await sendNextChapterReady(phone, story.title, nextChapter, storyUrl);
      await prisma.story.update({
        where: { id: story.id },
        data: { nextChapterNotifiedAt: now },
      });
      chaptersSent++;
    } catch (err) {
      errors.push(`chapter:${story.id}: ${String(err)}`);
    }
  }

  // ── 2. New-story notifications ────────────────────────────────────────────
  // For each user: find their single most recent completed/abandoned story,
  // check that its cooldown has expired and it hasn't been notified yet,
  // and that the user has no active story.
  const newStoryCandidates = await prisma.story.findMany({
    where: {
      nextChapterNotifiedAt: null,
      OR: [
        { status: 'completed', completedAt: { lte: cooldownCutoff } },
        { status: 'abandoned', abandonedAt: { lte: cooldownCutoff } },
      ],
      user: {
        phone: { not: null },
        stories: { none: { status: 'active' } },
      },
    },
    select: {
      id: true,
      completedAt: true,
      abandonedAt: true,
      user: { select: { id: true, phone: true } },
    },
    orderBy: { startedAt: 'desc' },
  });

  // Keep only the most recent story per user.
  const latestPerUser = new Map<string, typeof newStoryCandidates[number]>();
  for (const story of newStoryCandidates) {
    if (!latestPerUser.has(story.user.id)) {
      latestPerUser.set(story.user.id, story);
    }
  }

  for (const story of latestPerUser.values()) {
    try {
      await sendNewStoryReady(story.user.phone!, appUrl);
      await prisma.story.update({
        where: { id: story.id },
        data: { nextChapterNotifiedAt: now },
      });
      newStoriesSent++;
    } catch (err) {
      errors.push(`new-story:${story.id}: ${String(err)}`);
    }
  }

  return NextResponse.json({
    ok: true,
    chaptersSent,
    newStoriesSent,
    errors,
  });
}
