'use client';

import Link from 'next/link';
import { Story, Chapter } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckCircle, Lock, Circle, ArrowLeft, ArrowRight } from 'lucide-react';
import { clsx } from 'clsx';
import { GENRES } from '@/lib/mock-data';
import { t } from '@/lib/i18n';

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
  const genreLabel = t.genres[story.genre]?.label ?? genre?.label;

  return (
    <div className="max-w-2xl mx-auto">
      {/* Back link */}
      <div className="mb-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white transition-colors -ml-1.5 px-1.5 py-1.5 rounded-md hover:bg-white/5"
        >
          <ArrowLeft className="w-4 h-4" />
          {t.chapterReader.backToDashboard}
        </Link>
      </div>

      {/* Story header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <Badge variant="outline" className={clsx('border', genreBadgeMap[story.genre])}>
            {genre?.emoji} {genreLabel}
          </Badge>
          <span className="text-zinc-500 text-sm">·</span>
          <span className="text-zinc-400 text-sm">{story.title}</span>
        </div>

        {/* Chapter breadcrumb */}
        <div className="flex items-center gap-0.5 flex-wrap">
          {Array.from({ length: 5 }, (_, i) => i + 1).map((num) => {
            const chapterData = story.chapters.find((c) => c.number === num);
            const isCurrent = num === chapter.number;
            const isUnlocked = chapterData != null;
            const isCompleted = chapterData?.feedback != null;

            return (
              <div key={num} className="flex items-center">
                {num > 1 && (
                  <div className={clsx('h-px w-3 mx-0.5', isUnlocked ? 'bg-zinc-600' : 'bg-zinc-800')} />
                )}
                {isUnlocked ? (
                  <Link
                    href={`/story/${story.id}/chapter/${num}`}
                    className={clsx(
                      'flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors min-h-[36px]',
                      isCurrent
                        ? 'bg-purple-600/30 text-purple-300 border border-purple-500/40'
                        : 'text-zinc-400 hover:text-white hover:bg-white/5'
                    )}
                  >
                    {isCompleted ? (
                      <CheckCircle className="w-3.5 h-3.5" />
                    ) : (
                      <Circle className="w-3.5 h-3.5" />
                    )}
                    {t.chapterReader.chapterLabel(num)}
                  </Link>
                ) : (
                  <span className="flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs text-zinc-600 cursor-not-allowed min-h-[36px]">
                    <Lock className="w-3.5 h-3.5" />
                    {t.chapterReader.chapterLabel(num)}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Chapter content */}
      <article className="mb-12">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white mb-2 leading-tight tracking-tight">
          {t.chapterReader.chapterTitle(chapter.number, chapter.title)}
        </h1>
        <p className="text-zinc-500 text-sm mb-10 font-medium">
          {new Date(chapter.unlockedAt).toLocaleDateString(t.storyOverview.dateLocale, {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </p>

        {/* Reading column: 65–75 ch per VISION.md spec, comfortable on all screens */}
        <div className="text-zinc-200 text-[1rem] sm:text-[1.0625rem] leading-[1.9] space-y-[1.4em] max-w-[68ch]">
          {chapter.content.split('\n\n').map((paragraph, i) => {
            // Handle italicized lines (wrapped in *)
            if (paragraph.startsWith('*') && paragraph.endsWith('*')) {
              return (
                <p key={i} className="italic text-zinc-300/80 pl-4 border-l-2 border-zinc-600/50">
                  {paragraph.slice(1, -1)}
                </p>
              );
            }
            return <p key={i}>{paragraph}</p>;
          })}
        </div>
      </article>

      {/* Navigation between chapters */}
      <div className="flex justify-between items-center gap-3 mb-8 pt-5 border-t border-white/10">
        {chapter.number > 1 ? (
          <Link href={`/story/${story.id}/chapter/${chapter.number - 1}`} className="flex-1 sm:flex-none">
            <Button variant="outline" className="w-full sm:w-auto border-zinc-700 text-zinc-300 hover:text-white hover:border-zinc-500 gap-2">
              <ArrowLeft className="w-4 h-4" />
              {t.chapterReader.chapterLabel(chapter.number - 1)}
            </Button>
          </Link>
        ) : (
          <div />
        )}
        {chapter.number < story.currentChapter && chapter.feedback != null ? (
          <Link href={`/story/${story.id}/chapter/${chapter.number + 1}`} className="flex-1 sm:flex-none">
            <Button variant="outline" className="w-full sm:w-auto border-zinc-700 text-zinc-300 hover:text-white hover:border-zinc-500 gap-2">
              {t.chapterReader.chapterLabel(chapter.number + 1)}
              <ArrowRight className="w-4 h-4" />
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
