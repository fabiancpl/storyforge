import { notFound, redirect } from 'next/navigation';
import { auth } from '@/auth';
import { getChapterWithStory } from '@/lib/queries/stories';
import { ChapterPageClient } from '@/components/story/ChapterPageClient';

export default async function ChapterPage({
  params,
}: {
  params: Promise<{ storyId: string; num: string }>;
}) {
  const session = await auth();
  if (!session) redirect('/');

  const { storyId, num } = await params;
  const chapterNum = parseInt(num, 10);

  const result = await getChapterWithStory(storyId, chapterNum, session.user.id);
  if (!result) notFound();

  return <ChapterPageClient story={result.story} chapter={result.chapter} />;
}
