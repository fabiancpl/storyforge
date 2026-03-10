'use client';

import { use } from 'react';
import Link from 'next/link';
import { useAppStore } from '@/lib/mock-store';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowLeft, CheckCircle, Lock, Star, MessageSquare } from 'lucide-react';
import { clsx } from 'clsx';
import { GENRES } from '@/lib/mock-data';

const genreBadgeMap: Record<string, string> = {
  horror: 'bg-red-900/40 text-red-300 border-red-700/40',
  fantasy: 'bg-purple-900/40 text-purple-300 border-purple-700/40',
  'sci-fi': 'bg-cyan-900/40 text-cyan-300 border-cyan-700/40',
};

const statusBadgeMap: Record<string, string> = {
  active: 'bg-green-900/40 text-green-300 border-green-700/40',
  completed: 'bg-blue-900/40 text-blue-300 border-blue-700/40',
  abandoned: 'bg-zinc-800 text-zinc-400 border-zinc-600/40',
};

export default function StoryOverviewPage({ params }: { params: Promise<{ storyId: string }> }) {
  const { storyId } = use(params);
  const { state } = useAppStore();
  const story = state.stories.find((s) => s.id === storyId);

  if (!story) {
    return (
      <div className="max-w-lg mx-auto text-center py-16">
        <h1 className="text-xl font-bold text-white mb-2">Story not found</h1>
        <p className="text-zinc-400 text-sm mb-4">This story doesn&apos;t exist or belongs to another user.</p>
        <Link href="/library">
          <Button variant="outline" className="border-zinc-700 text-zinc-400 hover:text-white">
            Back to Library
          </Button>
        </Link>
      </div>
    );
  }

  const genre = GENRES.find((g) => g.id === story.genre);
  const avgRating =
    story.chapters.filter((c) => c.feedback).length > 0
      ? story.chapters
          .filter((c) => c.feedback)
          .reduce((s, c) => s + (c.feedback?.rating ?? 0), 0) /
        story.chapters.filter((c) => c.feedback).length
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
          Back to Library
        </Link>
      </div>

      {/* Story header */}
      <div className="mb-8">
        <div className="flex items-start justify-between gap-4 mb-3">
          <h1 className="text-3xl font-extrabold text-white leading-tight tracking-tight">{story.title}</h1>
          {avgRating && (
            <div className="flex items-center gap-1 text-yellow-400 flex-shrink-0 bg-yellow-900/20 border border-yellow-700/30 rounded-lg px-3 py-1.5">
              <Star className="w-4 h-4 fill-current" />
              <span className="text-sm font-semibold">{avgRating.toFixed(1)}</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          <Badge variant="outline" className={clsx('border', genreBadgeMap[story.genre])}>
            {genre?.emoji} {genre?.label}
          </Badge>
          <Badge variant="outline" className={clsx('border capitalize', statusBadgeMap[story.status])}>
            {story.status}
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
          Started {new Date(story.startedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          {story.completedAt && (
            <>
              {' '}· Completed{' '}
              {new Date(story.completedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </>
          )}
        </p>
      </div>

      {/* Chapter list */}
      <div>
        <h2 className="text-base font-semibold text-white mb-3">Chapters</h2>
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
                {/* Chapter number */}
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

                {/* Chapter info */}
                <div className="flex-1 min-w-0">
                  {isUnlocked ? (
                    <>
                      <p className="text-sm font-medium text-white truncate">{chapter.title}</p>
                      <p className="text-xs text-zinc-500 mt-0.5">
                        {new Date(chapter.unlockedAt).toLocaleDateString()}
                        {hasFeedback && chapter.feedback && (
                          <span className="ml-2 inline-flex items-center gap-1 text-yellow-400/80">
                            <Star className="w-2.5 h-2.5 fill-current" />
                            {chapter.feedback.rating}/5
                          </span>
                        )}
                      </p>
                    </>
                  ) : (
                    <p className="text-sm text-zinc-600">Locked</p>
                  )}
                </div>

                {/* Status icon + action */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  {hasFeedback ? (
                    <>
                      <CheckCircle className="w-4 h-4 text-purple-400" />
                      <Link href={`/story/${story.id}/chapter/${num}`}>
                        <Button size="sm" variant="ghost" className="text-xs text-zinc-400 hover:text-white h-7 px-2">
                          Read
                        </Button>
                      </Link>
                    </>
                  ) : isUnlocked ? (
                    <>
                      <MessageSquare className="w-4 h-4 text-yellow-400" />
                      <Link href={`/story/${story.id}/chapter/${num}`}>
                        <Button size="sm" className="text-xs bg-purple-600 hover:bg-purple-500 text-white h-7 px-2">
                          {story.status === 'active' ? 'Continue' : 'Read'}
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
