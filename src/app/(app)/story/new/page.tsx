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

  const [activeStory, recentlyAbandoned] = await Promise.all([
    getActiveStory(userId),
    prisma.story.findFirst({
      where: { userId, status: 'abandoned', abandonedAt: { gte: new Date(Date.now() - cooldownMs) } },
      select: { abandonedAt: true },
      orderBy: { abandonedAt: 'desc' },
    }),
  ]);

  const cooldownUntil = recentlyAbandoned?.abandonedAt
    ? new Date(recentlyAbandoned.abandonedAt.getTime() + cooldownMs).toISOString()
    : null;

  return (
    <NewStoryWizard
      hasActiveStory={activeStory !== null}
      cooldownUntil={cooldownUntil}
    />
  );
}
