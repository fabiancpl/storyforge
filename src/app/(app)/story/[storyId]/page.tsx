import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { auth } from '@/auth';
import { getStoryById } from '@/lib/queries/stories';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowLeft, BookOpen, CheckCircle, Lock, Star, MessageSquare, XCircle } from 'lucide-react';
import { clsx } from 'clsx';
import { t } from '@/lib/i18n';

const genreBadgeMap: Record<string, string> = {
  horror: 'bg-red-900/40 text-red-300 border-red-700/40',
  fantasy: 'bg-amber-900/40 text-amber-300 border-amber-700/40',
  'sci-fi': 'bg-cyan-900/40 text-cyan-300 border-cyan-700/40',
};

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
  if (!session) redirect('/');

  const { storyId } = await params;
  const story = await getStoryById(storyId, session.user.id);

  if (!story) notFound();

  const genre = t.genres.find((g) => g.id === story.genre);
  const genreLabel = genre?.label;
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

        <p className="text-xs text-zinc-500 mt-3">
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
        </p>
      </div>

      {/* Chapter list */}
      <div>
        <h2 className="text-base font-semibold text-white mb-3">{t.storyOverview.chapters}</h2>
        <div className="space-y-2">
          {Array.from({ length: 5 }, (_, i) => i + 1).map((num) => {
            const chapter = story.chapters.find((c) => c.number === num);
            const isUnlocked = chapter != null;
            const hasFeedback = chapter?.feedback != null;

            return (
              <div
                key={num}
                className={clsx(
                  'flex items-center gap-4 p-4 rounded-xl border transition-colors',
                  isUnlocked
                    ? 'bg-zinc-900/60 border-white/10 hover:border-white/20'
                    : 'bg-zinc-900/20 border-zinc-800/40 opacity-50'
                )}
              >
                <div
                  className={clsx(
                    'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold',
                    hasFeedback
                      ? 'bg-purple-600/20 text-purple-400 border border-purple-500/40'
                      : isUnlocked
                        ? 'bg-zinc-700/60 text-white border border-zinc-600/40'
                        : 'bg-zinc-800/60 text-zinc-600 border border-zinc-700/40'
                  )}
                >
                  {num}
                </div>

                <div className="flex-1 min-w-0">
                  {isUnlocked ? (
                    <>
                      <p className="text-sm font-medium text-white truncate">{chapter.title}</p>
                      <p className="text-xs text-zinc-500 mt-0.5">
                        {new Date(chapter.unlockedAt).toLocaleDateString(
                          t.storyOverview.dateLocale,
                          { year: 'numeric', month: 'long', day: 'numeric' }
                        )}
                        {hasFeedback && chapter.feedback && (
                          <span className="ml-2 inline-flex items-center gap-1 text-yellow-400/80">
                            <Star className="w-2.5 h-2.5 fill-current" />
                            {chapter.feedback.rating}/5
                          </span>
                        )}
                      </p>
                    </>
                  ) : (
                    <p className="text-sm text-zinc-600">{t.storyOverview.locked}</p>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  {hasFeedback ? (
                    <>
                      <CheckCircle className="w-4 h-4 text-purple-400" />
                      <Link href={`/story/${story.id}/chapter/${num}`}>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-xs text-zinc-400 hover:text-white h-7 px-2"
                        >
                          {t.storyOverview.read}
                        </Button>
                      </Link>
                    </>
                  ) : isUnlocked ? (
                    <>
                      <MessageSquare className="w-4 h-4 text-yellow-400" />
                      <Link href={`/story/${story.id}/chapter/${num}`}>
                        <Button
                          size="sm"
                          className="text-xs bg-purple-600 hover:bg-purple-500 text-white h-7 px-2"
                        >
                          {story.status === 'active' ? t.storyOverview.continue : t.storyOverview.read}
                        </Button>
                      </Link>
                    </>
                  ) : (
                    <Lock className="w-4 h-4 text-zinc-600" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
