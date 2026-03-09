'use client';

import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/lib/mock-store';
import { ChapterReader } from '@/components/story/ChapterReader';
import { FeedbackForm } from '@/components/story/FeedbackForm';
import { Button } from '@/components/ui/button';
import { Star, CheckCircle, Timer, Sparkles, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { clsx } from 'clsx';
import { Feedback } from '@/lib/types';

function formatCountdown(isoDate: string): string {
  const diff = new Date(isoDate).getTime() - Date.now();
  if (diff <= 0) return 'Available now';
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  return `${h}h ${m}m`;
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
  const toneLabel: Record<string, string> = {
    keep: 'Keep it the same',
    'more-suspense': 'More suspense',
    'faster-pace': 'Faster pace',
    'character-depth': 'More character depth',
    darker: 'Darker tone',
    lighter: 'Lighter tone',
  };

  return (
    <div className="bg-zinc-900/60 border border-white/10 rounded-xl p-5 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-green-400" />
          Your Feedback
        </h3>
        <StarDisplay rating={feedback.rating} />
      </div>
      <p className="text-sm text-zinc-300 leading-relaxed italic">&ldquo;{feedback.text}&rdquo;</p>
      {feedback.toneHint && (
        <p className="text-xs text-zinc-500">
          Tone hint: <span className="text-zinc-400">{toneLabel[feedback.toneHint] ?? feedback.toneHint}</span>
        </p>
      )}
      <p className="text-xs text-zinc-600">
        Submitted {new Date(feedback.submittedAt).toLocaleDateString()}
      </p>
    </div>
  );
}

export default function ChapterPage({
  params,
}: {
  params: Promise<{ storyId: string; num: string }>;
}) {
  const { storyId, num } = use(params);
  const chapterNum = parseInt(num, 10);
  const router = useRouter();
  const { state, submitFeedback, unlockNextChapter } = useAppStore();
  const [submitting, setSubmitting] = useState(false);
  const [unlocking, setUnlocking] = useState(false);

  const story = state.stories.find((s) => s.id === storyId);
  const chapter = story?.chapters.find((c) => c.number === chapterNum);

  if (!story || !chapter) {
    return (
      <div className="max-w-lg mx-auto text-center py-16">
        <h1 className="text-xl font-bold text-white mb-2">Chapter not found</h1>
        <p className="text-zinc-400 text-sm mb-4">
          This chapter doesn&apos;t exist or hasn&apos;t been unlocked yet.
        </p>
        <Link href="/dashboard">
          <Button variant="outline" className="border-zinc-700 text-zinc-400 hover:text-white">
            Back to Dashboard
          </Button>
        </Link>
      </div>
    );
  }

  const isLastChapter = chapterNum >= 5;
  const hasFeedback = chapter.feedback != null;
  const isCurrentChapter = chapterNum === story.currentChapter;
  const isActiveStory = story.status === 'active';

  const nextAvailable = story.nextChapterAvailableAt
    ? new Date(story.nextChapterAvailableAt)
    : null;
  const isOnCooldown = nextAvailable && nextAvailable > new Date();

  const canUnlockNext =
    isActiveStory &&
    hasFeedback &&
    isCurrentChapter &&
    !isLastChapter &&
    !isOnCooldown &&
    story.currentChapter < 5;

  const handleFeedbackSubmit = async (data: {
    rating: number;
    text: string;
    toneHint?: string;
  }) => {
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 600));
    submitFeedback(storyId, chapter.id, data);
    setSubmitting(false);
  };

  const handleUnlockNext = async () => {
    setUnlocking(true);
    await new Promise((r) => setTimeout(r, 800));
    unlockNextChapter(storyId);
    setUnlocking(false);
    router.push(`/story/${storyId}/chapter/${chapterNum + 1}`);
  };

  return (
    <ChapterReader story={story} chapter={chapter}>
      {/* Post-chapter section */}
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

        {/* Next chapter CTA (after feedback submitted, not on cooldown) */}
        {hasFeedback && isActiveStory && isCurrentChapter && (
          <div>
            {isLastChapter ? (
              <div className="flex items-center gap-3 bg-blue-900/20 border border-blue-700/30 rounded-xl p-4">
                <CheckCircle className="w-5 h-5 text-blue-400 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-blue-300">Story complete!</p>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    You&apos;ve finished all 5 chapters. Start a new adventure when you&apos;re ready.
                  </p>
                </div>
                <Link href="/story/new">
                  <Button size="sm" className="bg-purple-600 hover:bg-purple-500 text-white text-xs">
                    New Story
                  </Button>
                </Link>
              </div>
            ) : isOnCooldown ? (
              <div className="flex items-center gap-3 bg-orange-900/20 border border-orange-700/30 rounded-xl p-4">
                <Timer className="w-5 h-5 text-orange-400 flex-shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-orange-300">
                    Next chapter in {formatCountdown(story.nextChapterAvailableAt!)}
                  </p>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Come back in a bit — your story is being crafted.
                  </p>
                </div>
              </div>
            ) : canUnlockNext ? (
              <div className="flex items-center gap-3 bg-green-900/20 border border-green-700/30 rounded-xl p-4">
                <Sparkles className="w-5 h-5 text-green-400 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-green-300">Chapter {chapterNum + 1} is ready!</p>
                  <p className="text-xs text-zinc-400 mt-0.5">Your next chapter awaits.</p>
                </div>
                <Button
                  size="sm"
                  onClick={handleUnlockNext}
                  disabled={unlocking}
                  className="bg-green-600 hover:bg-green-500 text-white text-xs gap-1"
                >
                  {unlocking ? 'Loading...' : 'Read Next'}
                  {!unlocking && <ArrowRight className="w-3 h-3" />}
                </Button>
              </div>
            ) : null}
          </div>
        )}

        {/* Read-only story (completed/abandoned) CTA */}
        {story.status !== 'active' && (
          <div className="flex items-center gap-3 bg-zinc-800/40 border border-zinc-700/30 rounded-xl p-4">
            <div>
              <p className="text-sm font-medium text-zinc-300 capitalize">{story.status} story</p>
              <p className="text-xs text-zinc-500 mt-0.5">
                You&apos;re reading an archived story.
              </p>
            </div>
            <Link href={`/story/${storyId}`} className="ml-auto">
              <Button variant="outline" size="sm" className="border-zinc-600 text-zinc-400 hover:text-white text-xs">
                Story Overview
              </Button>
            </Link>
          </div>
        )}
      </div>
    </ChapterReader>
  );
}
