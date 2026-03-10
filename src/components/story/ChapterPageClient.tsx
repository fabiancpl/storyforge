'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { submitFeedback, unlockNextChapter } from '@/lib/actions/story';
import { ChapterReader } from './ChapterReader';
import { FeedbackForm } from './FeedbackForm';
import { Button } from '@/components/ui/button';
import { Star, CheckCircle, Timer, Sparkles, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { clsx } from 'clsx';
import { Story, Chapter, Feedback } from '@/lib/types';

// Placeholder content for chapters 3–5 — will be replaced by LLM generation
const MOCK_NEXT_CHAPTERS: Record<number, { title: string; content: string }> = {
  3: {
    title: 'Into the Deep',
    content: `The road narrowed as they pressed deeper into the unknown, each step carrying them further from everything familiar. The weight of what lay ahead settled across their shoulders like a mantle—heavy, unavoidable, and somehow also right.

What had begun as reluctant necessity was becoming something else. Purpose, perhaps. Or at least the shape of it.

The world around them shifted with every mile: the light changed, the sounds changed, the very quality of the air seemed to thicken with significance. They were entering a part of the story where the rules were different. Where the things they thought they knew would be tested.

Neither of them spoke much. There was an understanding between them now that didn't require words—the understanding of two people who have seen enough of each other's reactions to know what the other is thinking. It was not comfort, exactly. But it was something.

By nightfall, they had reached the threshold. It stood before them like a question, like an ending that was also a beginning, and they stood at its edge and looked at each other and made the decision that all the chapters before had been leading toward.

They stepped through. Whatever waited on the other side, they would face it together. That much, at least, was certain.`,
  },
  4: {
    title: 'The Reckoning',
    content: `Everything they had carried to this point—every choice, every compromise, every moment of doubt—converged in the chamber at the heart of it all.

The antagonist was not what they had expected. These things rarely were. The enemy you imagine is always cleaner, simpler, more satisfying to oppose than the reality you find. What waited for them was complicated and old and had reasons that were, if not justified, at least comprehensible in the way that tragedies are comprehensible: as the product of choices made under impossible conditions, compounding over time.

This did not make it easier. If anything, it made it harder.

The confrontation lasted longer than a fight and shorter than a conversation. Truths were spoken that could not be unsaid. Ground was conceded on both sides. In the end, the resolution was not victory or defeat but something more difficult to name—an arrangement, a transformation, a recognition that the world was not going to return to what it had been before, and that the people standing in it were not either.

They emerged changed. The story would require more of them still—one more chapter, one more crossing. But the character of what lay ahead had shifted.

They knew now what they were doing and why. That knowledge was hard-won and would not be wasted.`,
  },
  5: {
    title: 'What Remains',
    content: `In the end, it was smaller than they had imagined and larger than they could have prepared for. The ending of a story never looks, from the inside, the way it looks from the outside. There is no swell of music. There is no clean resolution. There is only the thing that happens, and then the moment after it, and then the slow realization that the arc has completed.

They survived. They changed. The world they returned to was the same world they had left—mostly—but they moved through it differently now. You do not walk through a story like this one and come out the same shape you went in. The pressures are too specific, the transformations too thorough.

What they had found, in the end, was not treasure or power or the answer to the question that had started everything. What they had found was harder to name and more durable: a clearer understanding of what they were capable of, and what they were willing to do, and who they would choose to be when the choice was live and costly.

The prophecy, the mission, the threat—these were the container. The contents were something else entirely. The contents were them.

They sat together in the ordinary light of a day that had no business being as peaceful as it was, given everything, and said very little to each other.

After a while, they went on.

There was still more world out there. There always was.`,
  },
};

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
          Tone hint:{' '}
          <span className="text-zinc-400">{toneLabel[feedback.toneHint] ?? feedback.toneHint}</span>
        </p>
      )}
      <p className="text-xs text-zinc-600">
        Submitted {new Date(feedback.submittedAt).toLocaleDateString()}
      </p>
    </div>
  );
}

interface Props {
  story: Story;
  chapter: Chapter;
}

export function ChapterPageClient({ story, chapter }: Props) {
  const router = useRouter();
  const chapterNum = chapter.number;
  const [submitting, setSubmitting] = useState(false);
  const [unlocking, setUnlocking] = useState(false);

  const isLastChapter = chapterNum >= 5;
  const hasFeedback = chapter.feedback != null;
  const isCurrentChapter = chapterNum === story.currentChapter;
  const isActiveStory = story.status === 'active';

  const nextAvailable = story.nextChapterAvailableAt
    ? new Date(story.nextChapterAvailableAt)
    : null;
  const isOnCooldown = nextAvailable && nextAvailable > new Date();

  const canUnlockNext =
    isActiveStory && hasFeedback && isCurrentChapter && !isLastChapter && !isOnCooldown;

  const handleFeedbackSubmit = async (data: {
    rating: number;
    text: string;
    toneHint?: string;
  }) => {
    setSubmitting(true);
    await submitFeedback(story.id, chapter.id, data.rating, data.text, data.toneHint);
    setSubmitting(false);
    router.refresh();
  };

  const handleUnlockNext = async () => {
    setUnlocking(true);
    const nextNum = chapterNum + 1;
    const mockChapter = MOCK_NEXT_CHAPTERS[nextNum] ?? {
      title: `Chapter ${nextNum}`,
      content: 'The story continues...',
    };
    await unlockNextChapter(story.id, mockChapter.title, mockChapter.content);
    setUnlocking(false);
    router.push(`/story/${story.id}/chapter/${nextNum}`);
  };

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
                  <p className="text-sm font-semibold text-blue-300">Story complete!</p>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    You&apos;ve finished all 5 chapters. Start a new adventure when you&apos;re
                    ready.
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
                  <p className="text-sm font-semibold text-green-300">
                    Chapter {chapterNum + 1} is ready!
                  </p>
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

        {/* Read-only story CTA */}
        {story.status !== 'active' && (
          <div className="flex items-center gap-3 bg-zinc-800/40 border border-zinc-700/30 rounded-xl p-4">
            <div>
              <p className="text-sm font-medium text-zinc-300 capitalize">{story.status} story</p>
              <p className="text-xs text-zinc-500 mt-0.5">You&apos;re reading an archived story.</p>
            </div>
            <Link href={`/story/${story.id}`} className="ml-auto">
              <Button
                variant="outline"
                size="sm"
                className="border-zinc-600 text-zinc-400 hover:text-white text-xs"
              >
                Story Overview
              </Button>
            </Link>
          </div>
        )}
      </div>
    </ChapterReader>
  );
}
