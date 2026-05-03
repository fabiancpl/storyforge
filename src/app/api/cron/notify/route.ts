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
    if (!story.user) continue;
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
  // Find users who have no active story, have a phone, and have at least one
  // un-notified completed/abandoned story whose cooldown has expired.
  const eligibleUsers = await prisma.user.findMany({
    where: {
      phone: { not: null },
      stories: {
        none: { status: 'active' },
        some: {
          nextChapterNotifiedAt: null,
          OR: [
            { status: 'completed', completedAt: { lte: cooldownCutoff } },
            { status: 'abandoned', abandonedAt: { lte: cooldownCutoff } },
          ],
        },
      },
    },
    select: { id: true, phone: true },
  });

  for (const user of eligibleUsers) {
    // Only notify if their MOST RECENT completed/abandoned story hasn't been
    // notified yet and its cooldown has expired. Older un-notified stories are
    // intentionally ignored — they would trigger the same generic message.
    const mostRecent = await prisma.story.findFirst({
      where: {
        userId: user.id,
        OR: [{ status: 'completed' }, { status: 'abandoned' }],
      },
      orderBy: { startedAt: 'desc' },
      select: { id: true, completedAt: true, abandonedAt: true, nextChapterNotifiedAt: true },
    });

    if (!mostRecent || mostRecent.nextChapterNotifiedAt !== null) continue;
    const endedAt = mostRecent.completedAt ?? mostRecent.abandonedAt;
    if (!endedAt || endedAt > cooldownCutoff) continue;

    try {
      await sendNewStoryReady(user.phone!, appUrl);
      await prisma.story.update({
        where: { id: mostRecent.id },
        data: { nextChapterNotifiedAt: now },
      });
      newStoriesSent++;
    } catch (err) {
      errors.push(`new-story:${mostRecent.id}: ${String(err)}`);
    }
  }

  return NextResponse.json({
    ok: true,
    chaptersSent,
    newStoriesSent,
    errors,
  });
}
