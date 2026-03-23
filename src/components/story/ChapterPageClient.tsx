'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { submitFeedback, unlockNextChapter, abandonStory } from '@/lib/actions/story';
import { generateNextChapter, StreamProgress } from '@/lib/generate-client';
import { ChapterReader } from './ChapterReader';
import { FeedbackForm } from './FeedbackForm';
import { Button } from '@/components/ui/button';
import { Star, CheckCircle, Timer, Sparkles, ArrowRight, AlertCircle, XCircle, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { clsx } from 'clsx';
import { Story, Chapter, Feedback } from '@/lib/types';
import { t } from '@/lib/i18n';

function useCountdown(isoDate: string | undefined, onExpire?: () => void): string {
  const calc = () => {
    if (!isoDate) return '';
    const diff = new Date(isoDate).getTime() - Date.now();
    if (diff <= 0) return t.chapter.availableNow;
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    return `${h}h ${m}m ${s}s`;
  };

  const [label, setLabel] = useState(calc);

  useEffect(() => {
    if (!isoDate) return;
    const id = setInterval(() => {
      const next = calc();
      setLabel(next);
      if (next === t.chapter.availableNow) {
        clearInterval(id);
        onExpire?.();
      }
    }, 1_000);
    return () => clearInterval(id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isoDate]);

  return label;
}

function StarDisplay({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          className={clsx(
            'w-4 h-4',
            s <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-zinc-700 fill-transparent'
          )}
        />
      ))}
    </div>
  );
}

function FeedbackDisplay({ feedback }: { feedback: Feedback }) {
  return (
    <div className="bg-zinc-900/60 border border-white/10 rounded-xl p-5 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-green-400" />
          {t.chapter.yourFeedback}
        </h3>
        <StarDisplay rating={feedback.rating} />
      </div>
      <p className="text-sm text-zinc-300 leading-relaxed italic">&ldquo;{feedback.text}&rdquo;</p>
      {feedback.toneHint && (
        <p className="text-xs text-zinc-500">
          {t.chapter.toneHint}{' '}
          <span className="text-zinc-400">
            {t.chapter.toneHints[feedback.toneHint] ?? feedback.toneHint}
          </span>
        </p>
      )}
      <p className="text-xs text-zinc-600">
        {t.chapter.submitted(
          new Date(feedback.submittedAt).toLocaleDateString(t.storyOverview.dateLocale, {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })
        )}
      </p>
    </div>
  );
}

function AbandonConfirm({
  onConfirm,
  onCancel,
  loading,
}: {
  onConfirm: () => void;
  onCancel: () => void;
  loading: boolean;
}) {
  return (
    <div className="flex items-center gap-3 bg-red-950/30 border border-red-800/40 rounded-xl p-4">
      <XCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
      <p className="text-xs text-red-300 flex-1">{t.chapter.abandonConfirmText}</p>
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-shrink-0">
        <Button
          size="sm"
          onClick={onConfirm}
          disabled={loading}
          className="sm:order-2 bg-red-700 hover:bg-red-600 text-white text-xs min-w-[90px]"
        >
          {loading ? (
            <>
              <span className="inline-block w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              {t.chapter.abandoning}
            </>
          ) : (
            t.chapter.abandonConfirm
          )}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={onCancel}
          disabled={loading}
          className="text-zinc-400 hover:text-white text-xs"
        >
          {t.chapter.abandonCancel}
        </Button>
      </div>
    </div>
  );
}

interface Props {
  story: Story;
  chapter?: Chapter;
}

export function ChapterPageClient({ story, chapter }: Props) {
  const router = useRouter();
  const chapterNum = chapter?.number ?? story.currentChapter + 1;
  const [submitting, setSubmitting] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [abandonConfirm, setAbandonConfirm] = useState(false);
  const [abandoning, setAbandoning] = useState(false);
  const [streamPhase, setStreamPhase] = useState<'idle' | 'streaming' | 'saving'>(
    chapter ? 'idle' : 'streaming'
  );
  const [streamProgress, setStreamProgress] = useState<StreamProgress>({ content: '' });

  const isLastChapter = chapterNum >= 5;
  const hasFeedback = chapter?.feedback != null;
  const isCurrentChapter = chapterNum === story.currentChapter;
  const isActiveStory = story.status === 'active';

  const nextAvailable = story.nextChapterAvailableAt
    ? new Date(story.nextChapterAvailableAt)
    : null;
  const [isOnCooldown, setIsOnCooldown] = useState(
    () => nextAvailable != null && nextAvailable > new Date()
  );
  useEffect(() => {
    setIsOnCooldown(nextAvailable != null && nextAvailable > new Date());
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [story.nextChapterAvailableAt]);

  const canUnlockNext =
    isActiveStory && hasFeedback && isCurrentChapter && !isLastChapter && !isOnCooldown;

  const countdown = useCountdown(story.nextChapterAvailableAt, () => setIsOnCooldown(false));

  const handleFeedbackSubmit = async (data: {
    rating: number;
    text: string;
    toneHint?: string;
  }) => {
    setSubmitting(true);
    await submitFeedback(story.id, chapter!.id, data.rating, data.text, data.toneHint);
    setSubmitting(false);
    router.refresh();
  };

  const handleAbandon = async () => {
    setAbandoning(true);
    await abandonStory(story.id);
    router.push('/dashboard');
  };

  const handleUnlockNext = async () => {
    setUnlocking(true);
    setUnlockError(null);
    const nextNum = chapterNum + 1;

    try {
      setStreamPhase('streaming');
      setStreamProgress({ content: '' });
      const result = await generateNextChapter(story.id, (p) => setStreamProgress(p));
      setStreamPhase('saving');
      const saveResult = await unlockNextChapter(story.id, result.chapterTitle, result.content);

      if ('error' in saveResult) {
        setUnlockError(saveResult.error);
        setUnlocking(false);
        setStreamPhase('idle');
        return;
      }

      router.push(`/story/${story.id}/chapter/${nextNum}`);
    } catch (err) {
      setUnlockError(err instanceof Error ? err.message : 'Generation failed. Please try again.');
      setUnlocking(false);
      setStreamPhase('idle');
    }
  };

  const autoGenerateStarted = useRef(false);
  useEffect(() => {
    if (!chapter && !autoGenerateStarted.current) {
      autoGenerateStarted.current = true;
      handleUnlockNext();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (streamPhase === 'streaming' || streamPhase === 'saving') {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          {streamProgress.chapterTitle ? (
            <h1 className="text-2xl font-bold text-white mb-1">{streamProgress.chapterTitle}</h1>
          ) : (
            <div className="h-8 w-48 bg-zinc-800 rounded animate-pulse mb-1" />
          )}
        </div>

        {streamProgress.content ? (
          <div className="relative">
            <div className="text-zinc-200 leading-[1.9] whitespace-pre-wrap text-[1rem] max-h-[60vh] overflow-hidden">
              {streamProgress.content}
              {streamPhase === 'streaming' && (
                <span className="inline-block w-0.5 h-4 bg-zinc-400 animate-pulse align-middle ml-0.5" />
              )}
            </div>
            <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-zinc-950 to-transparent pointer-events-none" />
          </div>
        ) : (
          <div className="space-y-3">
            {[80, 95, 70, 88, 60].map((w, i) => (
              <div key={i} className="h-4 bg-zinc-800 rounded animate-pulse" style={{ width: `${w}%` }} />
            ))}
          </div>
        )}

        <div className="mt-6 flex items-center gap-2 text-zinc-500 text-sm">
          <Loader2 className="w-4 h-4 animate-spin" />
          {streamPhase === 'saving' ? t.newStory.saving : t.chapter.writingNext}
        </div>
      </div>
    );
  }

  if (!chapter) return null;

  return (
    <ChapterReader story={story} chapter={chapter}>
      <div className="space-y-4 pb-20 lg:pb-8">
        {/* Feedback form or display */}
        {isActiveStory && isCurrentChapter && !hasFeedback ? (
          <FeedbackForm
            onSubmit={handleFeedbackSubmit}
            isLastChapter={isLastChapter}
            loading={submitting}
          />
        ) : hasFeedback ? (
          <FeedbackDisplay feedback={chapter.feedback!} />
        ) : null}

        {/* Next chapter CTA */}
        {hasFeedback && isActiveStory && isCurrentChapter && (
          <div>
            {isLastChapter ? (
              <div className="flex items-center gap-3 bg-blue-900/20 border border-blue-700/30 rounded-xl p-4">
                <CheckCircle className="w-5 h-5 text-blue-400 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-blue-300">{t.chapter.storyComplete}</p>
                  <p className="text-xs text-zinc-400 mt-0.5">{t.chapter.storyCompleteSubtext}</p>
                </div>
                <Link href="/story/new">
                  <Button size="sm" className="bg-purple-600 hover:bg-purple-500 text-white text-xs">
                    {t.chapter.newStory}
                  </Button>
                </Link>
              </div>
            ) : isOnCooldown ? (
              <div className="space-y-2">
                <div className="flex items-center gap-3 bg-orange-900/20 border border-orange-700/30 rounded-xl p-4">
                  <Timer className="w-5 h-5 text-orange-400 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-orange-300">
                      {t.chapter.nextChapterIn(countdown)}
                    </p>
                    <p className="text-xs text-zinc-400 mt-0.5">{t.chapter.cooldownSubtext}</p>
                  </div>
                </div>
                {abandonConfirm
                  ? <AbandonConfirm onConfirm={handleAbandon} onCancel={() => setAbandonConfirm(false)} loading={abandoning} />
                  : <div className="flex justify-center">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setAbandonConfirm(true)}
                        className="text-zinc-500 hover:text-red-400 hover:bg-red-950/30 text-xs gap-1"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        {t.chapter.abandonStory}
                      </Button>
                    </div>
                }
              </div>
            ) : canUnlockNext ? (
              <div className="space-y-2">
                <div className="flex items-center gap-3 bg-green-900/20 border border-green-700/30 rounded-xl p-4">
                  <Sparkles className="w-5 h-5 text-green-400 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-green-300">
                      {t.chapter.nextReady(chapterNum + 1)}
                    </p>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      {unlocking ? t.chapter.writingNext : t.chapter.yourNextChapterAwaits}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    onClick={handleUnlockNext}
                    disabled={unlocking || abandonConfirm}
                    className="bg-green-600 hover:bg-green-500 text-white text-xs gap-1"
                  >
                    {t.chapter.readNext}
                    <ArrowRight className="w-3 h-3" />
                  </Button>
                </div>
                {abandonConfirm
                  ? <AbandonConfirm onConfirm={handleAbandon} onCancel={() => setAbandonConfirm(false)} loading={abandoning} />
                  : <div className="flex justify-center">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setAbandonConfirm(true)}
                        disabled={unlocking}
                        className="text-zinc-500 hover:text-red-400 hover:bg-red-950/30 text-xs gap-1"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        {t.chapter.abandonStory}
                      </Button>
                    </div>
                }
                {unlockError && (
                  <div className="flex items-start gap-2 text-red-400 text-xs px-1">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                    {unlockError}
                  </div>
                )}
              </div>
            ) : null}
          </div>
        )}

        {/* Read-only story CTA */}
        {story.status !== 'active' && (
          <div className="flex items-center gap-3 bg-zinc-800/40 border border-zinc-700/30 rounded-xl p-4">
            <div>
              <p className="text-sm font-medium text-zinc-300 capitalize">
                {t.chapter.archivedStatus(t.statusLabels[story.status] ?? story.status)}
              </p>
              <p className="text-xs text-zinc-500 mt-0.5">{t.chapter.archivedSubtext}</p>
            </div>
            <Link href={`/story/${story.id}`} className="ml-auto">
              <Button
                variant="outline"
                size="sm"
                className="border-zinc-600 text-zinc-400 hover:text-white text-xs"
              >
                {t.chapter.storyOverview}
              </Button>
            </Link>
          </div>
        )}
      </div>
    </ChapterReader>
  );
}
