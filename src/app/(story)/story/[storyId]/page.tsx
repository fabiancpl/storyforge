import Link from 'next/link';
import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { auth } from '@/auth';
import { getStoryById } from '@/lib/queries/stories';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, BookOpen, CheckCircle, Star, XCircle } from 'lucide-react';
import { clsx } from 'clsx';
import { t } from '@/lib/i18n';
import { genreBadgeMap } from '@/lib/genre-styles';
import { ChapterList } from '@/components/story/ChapterList';
import { AbandonStoryButton } from '@/components/story/AbandonStoryButton';

const statusBadgeMap: Record<string, { class: string; icon: React.ReactNode }> = {
  active: { class: 'bg-green-900/40 text-green-300 border-green-700/40', icon: <BookOpen className="w-3 h-3" /> },
  completed: { class: 'bg-blue-900/40 text-blue-300 border-blue-700/40', icon: <CheckCircle className="w-3 h-3" /> },
  abandoned: { class: 'bg-zinc-800 text-zinc-400 border-zinc-600/40', icon: <XCircle className="w-3 h-3" /> },
};

export default async function StoryOverviewPage({
  params,
}: {
  params: Promise<{ storyId: string }>;
}) {
  const session = await auth();
  const userId = session?.user?.id ?? null;
  const cookieStore = await cookies();
  const guestToken = userId ? null : cookieStore.get('guest_story_token')?.value ?? null;

  if (!userId && !guestToken) redirect('/');

  const { storyId } = await params;
  const story = await getStoryById(storyId, userId, guestToken ?? undefined);

  if (!story) notFound();

  const genre = t.genres.find((g) => g.id === story.genre);
  const genreLabel = genre?.label;
  const currentChapterHasFeedback =
    story.chapters.find((c) => c.number === story.currentChapter)?.feedback != null;
  const ratedChapters = story.chapters.filter((c) => c.feedback);
  const avgRating =
    ratedChapters.length > 0
      ? ratedChapters.reduce((s, c) => s + (c.feedback?.rating ?? 0), 0) / ratedChapters.length
      : null;

  return (
    <div className="max-w-2xl mx-auto">
      {/* Back */}
      <div className="mb-6">
        <Link
          href="/library"
          className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          {t.storyOverview.backToLibrary}
        </Link>
      </div>

      {/* Story header */}
      <div className="mb-8">
        <div className="flex items-start justify-between gap-4 mb-3">
          <h1 className="text-3xl font-extrabold text-white leading-tight tracking-tight">
            {story.title}
          </h1>
          {avgRating && (
            <div className="flex items-center gap-1 text-yellow-400 flex-shrink-0 bg-yellow-900/20 border border-yellow-700/30 rounded-lg px-3 py-1.5">
              <Star className="w-4 h-4 fill-current" />
              <span className="text-sm font-semibold">{avgRating.toFixed(1)}</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          <Badge variant="outline" className={clsx('border', genreBadgeMap[story.genre])}>
            {genre?.emoji} {genreLabel}
          </Badge>
          <Badge
            variant="outline"
            className={clsx('border flex items-center gap-1', statusBadgeMap[story.status].class)}
          >
            {statusBadgeMap[story.status].icon}
            {t.statusLabels[story.status] ?? story.status}
          </Badge>
        </div>

        {/* Keywords */}
        <div className="flex flex-wrap gap-2">
          {story.keywords.map((kw) => (
            <span
              key={kw.id}
              className="text-sm px-3 py-1 bg-zinc-800/80 text-zinc-300 rounded-full border border-zinc-700/50"
            >
              {kw.label}
            </span>
          ))}
        </div>

        <p className="text-sm text-zinc-500 font-medium mt-3">
          {t.storyOverview.started}{' '}
          {new Date(story.startedAt).toLocaleDateString(t.storyOverview.dateLocale, {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
          {story.completedAt && (
            <>
              {' '}·{' '}{t.storyOverview.completed}{' '}
              {new Date(story.completedAt).toLocaleDateString(t.storyOverview.dateLocale, {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </>
          )}
          {story.abandonedAt && (
            <>
              {' '}·{' '}{t.storyOverview.abandoned}{' '}
              {new Date(story.abandonedAt).toLocaleDateString(t.storyOverview.dateLocale, {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </>
          )}
        </p>
      </div>

      {/* Chapter list */}
      <div className="space-y-4">
        <h2 className="text-base font-semibold text-white">{t.storyOverview.chapters}</h2>
        <ChapterList story={story} />
        {story.status === 'active' && story.userId !== null && currentChapterHasFeedback && (
          <AbandonStoryButton storyId={story.id} />
        )}
      </div>
    </div>
  );
}
