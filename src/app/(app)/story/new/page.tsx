import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { getActiveStory } from '@/lib/queries/stories';
import { prisma } from '@/lib/prisma';
import { NewStoryWizard } from '@/components/story/NewStoryWizard';

export default async function NewStoryPage() {
  const session = await auth();
  if (!session) redirect('/');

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

  return (
    <NewStoryWizard
      hasActiveStory={activeStory !== null}
      cooldownUntil={cooldownUntil}
    />
  );
}
