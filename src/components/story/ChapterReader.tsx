'use client';

import Link from 'next/link';
import { Story, Chapter } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckCircle, Lock, Circle, ArrowLeft, ArrowRight } from 'lucide-react';
import { clsx } from 'clsx';
import { GENRES } from '@/lib/mock-data';

interface ChapterReaderProps {
  story: Story;
  chapter: Chapter;
  children?: React.ReactNode; // slot for feedback form or next-chapter CTA
}

const genreBadgeMap: Record<string, string> = {
  horror: 'bg-red-900/40 text-red-300 border-red-700/40',
  fantasy: 'bg-purple-900/40 text-purple-300 border-purple-700/40',
  'sci-fi': 'bg-cyan-900/40 text-cyan-300 border-cyan-700/40',
};

export function ChapterReader({ story, chapter, children }: ChapterReaderProps) {
  const genre = GENRES.find((g) => g.id === story.genre);

  return (
    <div className="max-w-2xl mx-auto">
      {/* Back link */}
      <div className="mb-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>
      </div>

      {/* Story header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          <Badge variant="outline" className={clsx('border', genreBadgeMap[story.genre])}>
            {genre?.emoji} {genre?.label}
          </Badge>
          <span className="text-zinc-500 text-sm">·</span>
          <span className="text-zinc-400 text-sm">{story.title}</span>
        </div>

        {/* Chapter breadcrumb */}
        <div className="flex items-center gap-1 flex-wrap">
          {Array.from({ length: 5 }, (_, i) => i + 1).map((num) => {
            const chapterData = story.chapters.find((c) => c.number === num);
            const isCurrent = num === chapter.number;
            const isUnlocked = chapterData != null;
            const isCompleted = chapterData?.feedback != null;

            return (
              <div key={num} className="flex items-center">
                {num > 1 && (
                  <div className={clsx('h-px w-4 mx-0.5', isUnlocked ? 'bg-zinc-600' : 'bg-zinc-800')} />
                )}
                {isUnlocked ? (
                  <Link
                    href={`/story/${story.id}/chapter/${num}`}
                    className={clsx(
                      'flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium transition-colors',
                      isCurrent
                        ? 'bg-purple-600/30 text-purple-300 border border-purple-500/40'
                        : 'text-zinc-400 hover:text-white hover:bg-white/5'
                    )}
                  >
                    {isCompleted ? (
                      <CheckCircle className="w-3 h-3" />
                    ) : (
                      <Circle className="w-3 h-3" />
                    )}
                    Ch.{num}
                  </Link>
                ) : (
                  <span className="flex items-center gap-1 px-2 py-1 rounded-md text-xs text-zinc-600 cursor-not-allowed">
                    <Lock className="w-3 h-3" />
                    Ch.{num}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Chapter content */}
      <article className="prose prose-invert prose-zinc max-w-none mb-10">
        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2 leading-tight not-prose">
          Chapter {chapter.number}: {chapter.title}
        </h1>
        <p className="text-zinc-500 text-sm mb-8 not-prose">
          {new Date(chapter.unlockedAt).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </p>

        <div className="text-zinc-200 leading-relaxed text-base sm:text-[1.0625rem] space-y-4 not-prose">
          {chapter.content.split('\n\n').map((paragraph, i) => {
            // Handle italicized lines (wrapped in *)
            if (paragraph.startsWith('*') && paragraph.endsWith('*')) {
              return (
                <p key={i} className="italic text-zinc-300">
                  {paragraph.slice(1, -1)}
                </p>
              );
            }
            return <p key={i}>{paragraph}</p>;
          })}
        </div>
      </article>

      {/* Navigation between chapters */}
      <div className="flex justify-between items-center mb-8 pt-4 border-t border-white/10">
        {chapter.number > 1 ? (
          <Link href={`/story/${story.id}/chapter/${chapter.number - 1}`}>
            <Button variant="outline" size="sm" className="border-zinc-700 text-zinc-400 hover:text-white">
              <ArrowLeft className="w-4 h-4 mr-1" />
              Ch. {chapter.number - 1}
            </Button>
          </Link>
        ) : (
          <div />
        )}
        {chapter.number < story.currentChapter && chapter.feedback != null ? (
          <Link href={`/story/${story.id}/chapter/${chapter.number + 1}`}>
            <Button variant="outline" size="sm" className="border-zinc-700 text-zinc-400 hover:text-white">
              Ch. {chapter.number + 1}
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        ) : (
          <div />
        )}
      </div>

      {/* Feedback / next chapter slot */}
      {children}
    </div>
  );
}
