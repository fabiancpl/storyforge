import { auth } from '@/auth';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getActiveStory, getStoryByGuestToken } from '@/lib/queries/stories';
import { prisma } from '@/lib/prisma';
import { NewStoryWizard } from '@/components/story/NewStoryWizard';

export default async function NewStoryPage() {
  const session = await auth();

  if (session) {
    const userId = session.user.id;
    const cooldownMs = Number(process.env.CHAPTER_COOLDOWN_MS ?? 20 * 60 * 60 * 1000);
    const cutoff = new Date(Date.now() - cooldownMs);

    const [activeStory, recentlyEnded] = await Promise.all([
      getActiveStory(userId),
      prisma.story.findFirst({
        where: {
          userId,
          OR: [
            { status: 'abandoned', abandonedAt: { gte: cutoff } },
            { status: 'completed', completedAt: { gte: cutoff } },
          ],
        },
        select: { abandonedAt: true, completedAt: true },
        orderBy: [{ abandonedAt: 'desc' }, { completedAt: 'desc' }],
      }),
    ]);

    const endedAt = recentlyEnded?.completedAt ?? recentlyEnded?.abandonedAt ?? null;
    const cooldownUntil = endedAt
      ? new Date(endedAt.getTime() + cooldownMs).toISOString()
      : null;

    if (activeStory || cooldownUntil) redirect('/dashboard');

    return <NewStoryWizard hasActiveStory={false} cooldownUntil={null} />;
  }

  // No session — redirect returning guest to their story
  const cookieStore = await cookies();
  const guestToken = cookieStore.get('guest_story_token')?.value;
  if (guestToken) {
    const existing = await getStoryByGuestToken(guestToken);
    if (existing) redirect(`/story/${existing.id}/chapter/1`);
  }

  return <NewStoryWizard hasActiveStory={false} cooldownUntil={null} />;
}
