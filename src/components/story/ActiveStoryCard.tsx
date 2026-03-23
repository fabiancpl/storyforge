'use client';

import Link from 'next/link';
import { Story } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Star, CheckCircle, AlertCircle, Sparkles, Timer, ArrowRight } from 'lucide-react';
import { clsx } from 'clsx';
import { t } from '@/lib/i18n';
import { genreBadgeMap } from '@/lib/genre-styles';
import { ChapterProgressBar } from '@/components/story/ChapterProgressBar';
import { useCountdown } from '@/lib/hooks/useCountdown';

export function ActiveStoryCard({ story }: { story: Story }) {
  const genre = t.genres.find((g) => g.id === story.genre);
  const genreLabel = genre?.label;
  const currentChapter = story.chapters.find((c) => c.number === story.currentChapter);
  const hasFeedback = currentChapter?.feedback != null;
  const chaptersWithFeedback = story.chapters.filter((c) => c.feedback != null).length;
  const progressPct = (chaptersWithFeedback / 5) * 100;
  const avgRating =
    chaptersWithFeedback > 0
      ? story.chapters.filter((c) => c.feedback).reduce((s, c) => s + (c.feedback?.rating ?? 0), 0) / chaptersWithFeedback
      : null;

  const nextAvailable = story.nextChapterAvailableAt ? new Date(story.nextChapterAvailableAt) : null;
  const isOnCooldown = !!(nextAvailable && nextAvailable > new Date());
  const isComplete = story.currentChapter >= 5 && hasFeedback;
  const canReadNext = !isOnCooldown && !isComplete && hasFeedback;

  const countdown = useCountdown(isOnCooldown ? story.nextChapterAvailableAt : undefined);

  return (
    <Card className="bg-zinc-900/60 border-white/10">
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <CardTitle className="text-xl text-white">{story.title}</CardTitle>
            <Badge variant="outline" className={clsx('border', genreBadgeMap[story.genre])}>
              {genre?.emoji} {genreLabel}
            </Badge>
            {avgRating !== null && (
              <div className="flex items-center gap-1 text-yellow-400">
                <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                <span className="text-xs font-medium">{avgRating.toFixed(1)}</span>
              </div>
            )}
          </div>
          <Link href={`/story/${story.id}`}>
            <Button variant="outline" size="sm" className="border-zinc-700 text-zinc-400 hover:text-white flex-shrink-0">
              {t.dashboard.overview}
            </Button>
          </Link>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Keywords */}
        <div className="flex flex-wrap gap-1.5">
          {story.keywords.map((kw) => (
            <span
              key={kw.id}
              className="text-xs px-2.5 py-0.5 bg-zinc-800/80 text-zinc-400 rounded-full border border-zinc-700/50"
            >
              {kw.label}
            </span>
          ))}
        </div>

        {/* Chapter progress */}
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-zinc-300 font-medium">{t.storyCard.chapterOf(story.currentChapter)}</span>
            <span className="text-zinc-500">{Math.round(progressPct)}%</span>
          </div>
          <ChapterProgressBar chapters={story.chapters} height="md" />
        </div>

        {/* Status panel */}
        {isOnCooldown ? (
          <div className="flex items-center gap-3 bg-orange-900/20 border border-orange-700/30 rounded-xl p-4">
            <Timer className="w-5 h-5 text-orange-400 flex-shrink-0" />
            <p className="text-sm font-semibold text-orange-400 flex-1">
              {t.dashboard.status.nextChapterIn(countdown)}
            </p>
          </div>
        ) : canReadNext ? (
          <div className="flex items-center gap-3 bg-green-900/20 border border-green-700/30 rounded-xl p-4">
            <Sparkles className="w-5 h-5 text-green-300 flex-shrink-0" />
            <p className="text-sm font-semibold text-green-300 flex-1">
              {t.dashboard.status.nextReady}
            </p>
            <Link href={`/story/${story.id}/chapter/${story.currentChapter + 1}`}>
              <Button size="sm" className="bg-green-600 hover:bg-green-500 text-white text-xs gap-1">
                {t.dashboard.status.readChapter(story.currentChapter + 1)}
                <ArrowRight className="w-3 h-3" />
              </Button>
            </Link>
          </div>
        ) : !hasFeedback ? (
          <div className="flex items-center gap-3 bg-yellow-900/20 border border-yellow-700/30 rounded-xl p-4">
            <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0" />
            <p className="text-sm font-semibold text-yellow-300 flex-1">
              {t.dashboard.status.feedbackRequired}
            </p>
            <Link href={`/story/${story.id}/chapter/${story.currentChapter}`}>
              <Button size="sm" className="bg-yellow-600 hover:bg-yellow-500 text-white text-xs gap-1">
                {t.dashboard.status.readChapter(story.currentChapter)}
                <ArrowRight className="w-3 h-3" />
              </Button>
            </Link>
          </div>
        ) : (
          <>
            <div className="flex items-start gap-3 bg-zinc-800/50 rounded-lg p-3">
              <CheckCircle className="w-4 h-4 mt-0.5 text-blue-400 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-blue-400">{t.dashboard.status.storyComplete}</p>
                <p className="text-xs text-zinc-400 mt-0.5">{t.dashboard.status.storyCompleteSubtext}</p>
              </div>
            </div>
            <Link href={`/story/${story.id}/chapter/1`}>
              <Button className="w-full bg-purple-600 hover:bg-purple-500 text-white">
                {t.dashboard.status.readAgain}
              </Button>
            </Link>
          </>
        )}
      </CardContent>
    </Card>
  );
}
