'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Story } from '@/lib/types';
import { Button } from '@/components/ui/button';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle,
  Lock,
  Sparkles,
  Star,
  Timer,
} from 'lucide-react';
import { clsx } from 'clsx';
import { t } from '@/lib/i18n';
import { useCountdown } from '@/lib/hooks/useCountdown';

type ChapterState =
  | 'read'
  | 'feedback-pending'
  | 'cooldown'
  | 'next-ready'
  | 'unlocked-inactive'
  | 'locked';

function getChapterState(
  num: number,
  story: Story,
  isOnCooldown: boolean,
): ChapterState {
  const chapter = story.chapters.find((c) => c.number === num);
  const hasFeedback = chapter?.feedback != null;
  const isActive = story.status === 'active';
  const currentChapterHasFeedback =
    story.chapters.find((c) => c.number === story.currentChapter)?.feedback != null;

  if (hasFeedback) return 'read';
  if (chapter && isActive) return 'feedback-pending';
  if (chapter && !isActive) return 'unlocked-inactive';
  if (
    !chapter &&
    num === story.currentChapter + 1 &&
    isActive &&
    currentChapterHasFeedback &&
    story.nextChapterAvailableAt != null
  ) {
    return isOnCooldown ? 'cooldown' : 'next-ready';
  }
  return 'locked';
}

const circleClass: Record<ChapterState, string> = {
  'read':               'bg-purple-600/20 text-purple-400 border border-purple-500/40',
  'feedback-pending':   'bg-yellow-900/30 text-yellow-400 border border-yellow-700/40',
  'cooldown':           'bg-orange-900/30 text-orange-400 border border-orange-700/40',
  'next-ready':         'bg-green-900/30 text-green-400 border border-green-700/40',
  'unlocked-inactive':  'bg-zinc-700/60 text-white border border-zinc-600/40',
  'locked':             'bg-zinc-800/60 text-zinc-600 border border-zinc-700/40',
};

const rowClass: Record<ChapterState, string> = {
  'read':               'bg-zinc-900/60 border-white/10 hover:border-white/20',
  'feedback-pending':   'bg-yellow-900/10 border-yellow-800/30 hover:border-yellow-700/50',
  'cooldown':           'bg-orange-900/10 border-orange-800/30',
  'next-ready':         'bg-green-900/20 border-green-700/30 hover:border-green-700/50',
  'unlocked-inactive':  'bg-zinc-900/60 border-white/10 hover:border-white/20',
  'locked':             'bg-zinc-900/20 border-zinc-800/40 opacity-50',
};

export function ChapterList({ story }: { story: Story }) {
  const nextAvailable = story.nextChapterAvailableAt
    ? new Date(story.nextChapterAvailableAt)
    : null;

  const [isOnCooldown, setIsOnCooldown] = useState(
    () => nextAvailable != null && nextAvailable > new Date(),
  );

  useEffect(() => {
    setIsOnCooldown(nextAvailable != null && nextAvailable > new Date());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [story.nextChapterAvailableAt]);

  const countdown = useCountdown(
    isOnCooldown ? story.nextChapterAvailableAt : undefined,
    () => setIsOnCooldown(false),
  );

  return (
    <div className="space-y-2">
      {Array.from({ length: 5 }, (_, i) => i + 1).map((num) => {
        const chapter = story.chapters.find((c) => c.number === num);
        const state = getChapterState(num, story, isOnCooldown);

        return (
          <div
            key={num}
            className={clsx(
              'flex items-center gap-4 p-4 rounded-xl border transition-colors',
              rowClass[state],
            )}
          >
            {/* Number circle */}
            <div
              className={clsx(
                'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold',
                circleClass[state],
              )}
            >
              {num}
            </div>

            {/* Middle: title + date/rating */}
            <div className="flex-1 min-w-0">
              {chapter ? (
                <>
                  <p className="text-sm font-medium text-white truncate">{chapter.title}</p>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    {new Date(chapter.unlockedAt).toLocaleDateString(
                      t.storyOverview.dateLocale,
                      { year: 'numeric', month: 'long', day: 'numeric' },
                    )}
                    {chapter.feedback && (
                      <span className="ml-2 inline-flex items-center gap-1 text-yellow-400/80">
                        <Star className="w-2.5 h-2.5 fill-current" />
                        {chapter.feedback.rating}
                      </span>
                    )}
                  </p>
                </>
              ) : state === 'cooldown' ? (
                <p className="text-sm font-medium text-orange-400">
                  {t.dashboard.status.nextChapterIn(countdown)}
                </p>
              ) : state === 'next-ready' ? (
                <p className="text-sm font-medium text-green-400">
                  {t.storyOverview.chapterAvailable}
                </p>
              ) : (
                <p className="text-sm text-zinc-600">{t.storyOverview.locked}</p>
              )}
            </div>

            {/* Right: icon + button */}
            <div className="flex items-center gap-2 flex-shrink-0">
              {state === 'read' || state === 'unlocked-inactive' ? (
                <>
                  <CheckCircle
                    className={clsx(
                      'w-4 h-4',
                      state === 'read' ? 'text-purple-400' : 'text-zinc-500',
                    )}
                  />
                  <Link href={`/story/${story.id}/chapter/${num}`}>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-xs border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-500 h-7 px-2 gap-1"
                    >
                      {t.storyOverview.read}
                      <ArrowRight className="w-3 h-3" />
                    </Button>
                  </Link>
                </>
              ) : state === 'feedback-pending' ? (
                <>
                  <AlertCircle className="w-4 h-4 text-yellow-400" />
                  <Link href={`/story/${story.id}/chapter/${num}`}>
                    <Button
                      size="sm"
                      className="text-xs bg-yellow-600 hover:bg-yellow-500 text-white h-7 px-2 gap-1"
                    >
                      {t.storyOverview.read}
                      <ArrowRight className="w-3 h-3" />
                    </Button>
                  </Link>
                </>
              ) : state === 'cooldown' ? (
                <Timer className="w-4 h-4 text-orange-400" />
              ) : state === 'next-ready' ? (
                <>
                  <Sparkles className="w-4 h-4 text-green-400" />
                  <Link href={`/story/${story.id}/chapter/${num}`}>
                    <Button
                      size="sm"
                      className="text-xs bg-green-600 hover:bg-green-500 text-white h-7 px-2 gap-1"
                    >
                      {t.storyOverview.read}
                      <ArrowRight className="w-3 h-3" />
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
  );
}
