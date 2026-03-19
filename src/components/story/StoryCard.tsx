'use client';

import Link from 'next/link';
import { Story } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Star, Clock, BookOpen, CheckCircle, XCircle } from 'lucide-react';
import { clsx } from 'clsx';
import { t } from '@/lib/i18n';

interface StoryCardProps {
  story: Story;
}

const genreBadgeMap: Record<string, string> = {
  horror: 'bg-red-900/40 text-red-300 border-red-700/40',
  fantasy: 'bg-amber-900/40 text-amber-300 border-amber-700/40',
  'sci-fi': 'bg-cyan-900/40 text-cyan-300 border-cyan-700/40',
};

function formatCountdown(isoDate: string): string {
  const diff = new Date(isoDate).getTime() - Date.now();
  if (diff <= 0) return t.storyCard.availableNow;
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

function getStoryStatus(story: Story): { label: string; description: string; color: string } {
  if (story.status === 'completed')
    return { label: t.statusLabels.completed, description: t.storyCard.completedDesc, color: 'text-blue-400' };
  if (story.status === 'abandoned')
    return { label: t.statusLabels.abandoned, description: t.storyCard.abandonedDesc(story.currentChapter), color: 'text-zinc-400' };

  const currentChapter = story.chapters.find((c) => c.number === story.currentChapter);
  const hasFeedback = currentChapter?.feedback != null;

  if (!hasFeedback) {
    return {
      label: t.storyCard.feedbackRequired,
      description: t.storyCard.feedbackRequiredDesc,
      color: 'text-yellow-400',
    };
  }

  if (story.nextChapterAvailableAt) {
    const available = new Date(story.nextChapterAvailableAt);
    if (available > new Date()) {
      return {
        label: t.storyCard.onCooldown,
        description: t.storyCard.nextChapterIn(formatCountdown(story.nextChapterAvailableAt)),
        color: 'text-orange-400',
      };
    }
  }

  if (story.currentChapter >= 5) {
    return {
      label: t.storyCard.feedbackRequired,
      description: t.storyCard.feedbackFinalDesc,
      color: 'text-yellow-400',
    };
  }

  return { label: t.storyCard.ready, description: t.storyCard.readyDesc, color: 'text-green-400' };
}

export function StoryCard({ story }: StoryCardProps) {
  const genre = t.genres.find((g) => g.id === story.genre);
  const genreLabel = genre?.label;
  const storyStatusInfo = getStoryStatus(story);
  const chaptersWithFeedback = story.chapters.filter((c) => c.feedback != null).length;
  const progressPct = (chaptersWithFeedback / 5) * 100;
  const generatedPct = (story.currentChapter / 5) * 100;
  const avgRating =
    story.chapters
      .filter((c) => c.feedback)
      .reduce((sum, c) => sum + (c.feedback?.rating ?? 0), 0) /
      (story.chapters.filter((c) => c.feedback).length || 1);

  const statusBadgeMap: Record<string, { class: string; icon: React.ReactNode; label: string }> = {
    active: {
      class: 'bg-green-900/40 text-green-300 border-green-700/40',
      icon: <BookOpen className="w-3 h-3" />,
      label: t.statusLabels.active,
    },
    completed: {
      class: 'bg-blue-900/40 text-blue-300 border-blue-700/40',
      icon: <CheckCircle className="w-3 h-3" />,
      label: t.statusLabels.completed,
    },
    abandoned: {
      class: 'bg-zinc-800/60 text-zinc-400 border-zinc-600/40',
      icon: <XCircle className="w-3 h-3" />,
      label: t.statusLabels.abandoned,
    },
  };

  const statusInfo = statusBadgeMap[story.status];

  const chapterLink =
    story.status !== 'abandoned'
      ? `/story/${story.id}/chapter/${story.currentChapter}`
      : `/story/${story.id}`;

  return (
    <Card className="bg-zinc-900/60 border-white/10 hover:border-white/20 transition-colors">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-white text-base leading-tight mb-1.5 truncate">
              {story.title}
            </h3>
            <div className="flex flex-wrap gap-1.5">
              <Badge
                variant="outline"
                className={clsx('text-xs border', genreBadgeMap[story.genre])}
              >
                {genre?.emoji} {genreLabel}
              </Badge>
              <Badge
                variant="outline"
                className={clsx('text-xs border flex items-center gap-1', statusInfo.class)}
              >
                {statusInfo.icon}
                {statusInfo.label}
              </Badge>
            </div>
          </div>
          {story.chapters.filter((c) => c.feedback).length > 0 && (
            <div className="flex items-center gap-1 text-yellow-400 flex-shrink-0">
              <Star className="w-3.5 h-3.5 fill-current" />
              <span className="text-sm font-medium">{avgRating.toFixed(1)}</span>
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* Keywords */}
        <div className="flex flex-wrap gap-1">
          {story.keywords.slice(0, 3).map((kw) => (
            <span
              key={kw.id}
              className="text-xs px-2 py-0.5 bg-zinc-800/80 text-zinc-400 rounded-full border border-zinc-700/50"
            >
              {kw.label}
            </span>
          ))}
          {story.keywords.length > 3 && (
            <span className="text-xs px-2 py-0.5 text-zinc-500">+{story.keywords.length - 3}</span>
          )}
        </div>

        {/* Progress */}
        <div>
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs text-zinc-400">
              {t.storyCard.chapterOf(story.currentChapter)}
            </span>
            <span className="text-xs text-zinc-500">{Math.round(progressPct)}%</span>
          </div>
          <div className="relative h-1.5 rounded-full bg-zinc-800 overflow-hidden">
            <div
              className="absolute inset-y-0 left-0 bg-purple-500/40 transition-all"
              style={{ width: `${generatedPct}%` }}
            />
            <div
              className="absolute inset-y-0 left-0 bg-purple-500 transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Status line */}
        <div className={clsx('flex items-center gap-1.5 text-xs', storyStatusInfo.color)}>
          <Clock className="w-3.5 h-3.5" />
          <span>{storyStatusInfo.description}</span>
        </div>

        <Link href={chapterLink}>
          <Button
            size="sm"
            variant={story.status === 'abandoned' ? 'outline' : 'default'}
            className={clsx(
              'w-full mt-1 text-sm',
              story.status === 'abandoned'
                ? 'border-zinc-600 text-zinc-400 hover:text-white hover:border-zinc-400'
                : 'bg-purple-600 hover:bg-purple-500 text-white'
            )}
          >
            {story.status === 'abandoned' ? t.storyCard.viewStory : t.storyCard.read}
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
