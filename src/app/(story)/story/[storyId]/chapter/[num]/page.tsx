import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { auth } from '@/auth';
import { getChapterWithStory, getStoryById } from '@/lib/queries/stories';
import { ChapterPageClient } from '@/components/story/ChapterPageClient';

export default async function ChapterPage({
  params,
}: {
  params: Promise<{ storyId: string; num: string }>;
}) {
  const session = await auth();
  const userId = session?.user?.id ?? null;
  const cookieStore = await cookies();
  const guestToken = userId ? null : cookieStore.get('guest_story_token')?.value ?? null;

  if (!userId && !guestToken) redirect('/');

  const { storyId, num } = await params;
  const chapterNum = parseInt(num, 10);

  const result = await getChapterWithStory(storyId, chapterNum, userId, guestToken ?? undefined);
  if (result) {
    return <ChapterPageClient story={result.story} chapter={result.chapter} />;
  }

  // Chapter doesn't exist yet — check if it's the next chapter ready to generate
  const story = await getStoryById(storyId, userId, guestToken ?? undefined);
  if (
    story &&
    story.status === 'active' &&
    chapterNum === story.currentChapter + 1 &&
    chapterNum <= 5 &&
    story.nextChapterAvailableAt != null &&
    new Date(story.nextChapterAvailableAt) <= new Date()
  ) {
    return <ChapterPageClient story={story} />;
  }

  notFound();
}
