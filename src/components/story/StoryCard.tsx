'use client';

import Link from 'next/link';
import { useRef, useLayoutEffect, useState, useCallback } from 'react';
import { useCountdown } from '@/lib/hooks/useCountdown';
import { Story } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Star, AlertCircle, Timer, Sparkles, BookOpen, CheckCircle, XCircle } from 'lucide-react';
import { clsx } from 'clsx';
import { t } from '@/lib/i18n';
import { genreBadgeMap } from '@/lib/genre-styles';
import { ChapterProgressBar } from '@/components/story/ChapterProgressBar';

function KeywordList({ keywords }: { keywords: Story['keywords'] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLSpanElement | null)[]>([]);
  // null = needs measuring (all items shown); number = first overflow index
  const [overflowFrom, setOverflowFrom] = useState<number | null>(null);

  const measure = useCallback(() => {
    const items = itemRefs.current;
    const first = items[0];
    if (!first) return;
    const baseTop = first.offsetTop;
    let cutoff = keywords.length;
    for (let i = 1; i < keywords.length; i++) {
      const el = items[i];
      if (el && el.offsetTop > baseTop) {
        cutoff = i;
        break;
      }
    }
    setOverflowFrom(cutoff);
  }, [keywords.length]);

  // Reset when keywords change so all items are shown for measurement
  useLayoutEffect(() => {
    setOverflowFrom(null);
  }, [keywords]);

  // Measure after every render where overflowFrom is null
  useLayoutEffect(() => {
    if (overflowFrom === null) measure();
  });

  // Re-measure on container resize
  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const ro = new ResizeObserver(() => setOverflowFrom(null));
    ro.observe(container);
    return () => ro.disconnect();
  }, []);

  const visibleCount = overflowFrom ?? keywords.length;
  const overflow = keywords.length - visibleCount;

  return (
    <div ref={containerRef} className="flex flex-wrap gap-1">
      {keywords.map((kw, i) => (
        <span
          key={kw.id}
          ref={(el) => { itemRefs.current[i] = el; }}
          className={clsx(
            'text-xs px-2 py-0.5 bg-zinc-800/80 text-zinc-400 rounded-full border border-zinc-700/50',
            i >= visibleCount && 'hidden'
          )}
        >
          {kw.label}
        </span>
      ))}
      {overflow > 0 && (
        <span className="text-xs px-2 py-0.5 bg-zinc-800/80 text-zinc-400 rounded-full border border-zinc-700/50">+{overflow}</span>
      )}
    </div>
  );
}

interface StoryCardProps {
  story: Story;
}

function formatCountdown(isoDate: string): string {
  const diff = new Date(isoDate).getTime() - Date.now();
  if (diff <= 0) return t.storyCard.availableNow;
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

function getStoryStatus(story: Story): { label: string; description: string; color: string; icon: React.ReactNode } {
  if (story.status === 'completed')
    return { label: t.statusLabels.completed, description: t.storyCard.completedDesc, color: 'text-blue-400', icon: <CheckCircle className="w-3.5 h-3.5" /> };
  if (story.status === 'abandoned')
    return { label: t.statusLabels.abandoned, description: t.storyCard.abandonedDesc(story.currentChapter), color: 'text-zinc-400', icon: <XCircle className="w-3.5 h-3.5" /> };

  const currentChapter = story.chapters.find((c) => c.number === story.currentChapter);
  const hasFeedback = currentChapter?.feedback != null;

  if (!hasFeedback) {
    return {
      label: t.storyCard.feedbackRequired,
      description: t.storyCard.feedbackRequiredDesc,
      color: 'text-yellow-400',
      icon: <AlertCircle className="w-3.5 h-3.5" />,
    };
  }

  if (story.nextChapterAvailableAt) {
    const available = new Date(story.nextChapterAvailableAt);
    if (available > new Date()) {
      return {
        label: t.storyCard.onCooldown,
        description: t.storyCard.nextChapterIn(formatCountdown(story.nextChapterAvailableAt)),
        color: 'text-orange-400',
        icon: <Timer className="w-3.5 h-3.5" />,
      };
    }
  }

  if (story.currentChapter >= 5) {
    return {
      label: t.storyCard.feedbackRequired,
      description: t.storyCard.feedbackFinalDesc,
      color: 'text-yellow-400',
      icon: <AlertCircle className="w-3.5 h-3.5" />,
    };
  }

  return { label: t.storyCard.ready, description: t.storyCard.readyDesc, color: 'text-green-300', icon: <Sparkles className="w-3.5 h-3.5" /> };
}

export function StoryCard({ story }: StoryCardProps) {
  const genre = t.genres.find((g) => g.id === story.genre);
  const genreLabel = genre?.label;
  const isOnCooldown = !!story.nextChapterAvailableAt && new Date(story.nextChapterAvailableAt) > new Date();
  const countdown = useCountdown(isOnCooldown ? story.nextChapterAvailableAt : undefined);
  const storyStatusInfo = getStoryStatus(story);
  const statusDescription = isOnCooldown ? t.storyCard.nextChapterIn(countdown) : storyStatusInfo.description;
  const chaptersWithFeedback = story.chapters.filter((c) => c.feedback != null).length;
  const progressPct = (chaptersWithFeedback / 5) * 100;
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

  const chapterLink = `/story/${story.id}`;

  return (
    <Card className="bg-zinc-900/60 border-white/10 hover:border-white/20 transition-colors">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-white text-base leading-tight mb-1.5 truncate">
              {story.title}
            </h3>
            <div className="flex flex-wrap gap-2">
              <Badge
                variant="outline"
                className={clsx('border', genreBadgeMap[story.genre])}
              >
                {genre?.emoji} {genreLabel}
              </Badge>
              <Badge
                variant="outline"
                className={clsx('border', statusInfo.class)}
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
        <KeywordList keywords={story.keywords} />

        {/* Progress */}
        <div>
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs text-zinc-400">
              {t.storyCard.chapterOf(story.currentChapter)}
            </span>
            <span className="text-xs text-zinc-500">{Math.round(progressPct)}%</span>
          </div>
          <ChapterProgressBar chapters={story.chapters} />
        </div>

        {/* Status line */}
        <div className={clsx('flex items-center gap-1.5 text-xs', storyStatusInfo.color)}>
          {storyStatusInfo.icon}
          <span>{statusDescription}</span>
        </div>

        <Link href={chapterLink}>
          <Button
            size="sm"
            variant="outline"
            className="w-full mt-1 text-sm border-zinc-600 text-zinc-400 hover:text-white hover:border-zinc-400"
          >
            {t.storyCard.viewStory}
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
