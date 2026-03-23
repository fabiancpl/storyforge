import { clsx } from 'clsx';
import { Chapter } from '@/lib/types';

interface ChapterProgressBarProps {
  chapters: Chapter[];
  height?: 'sm' | 'md';
}

export function ChapterProgressBar({ chapters, height = 'sm' }: ChapterProgressBarProps) {
  return (
    <div className="flex gap-1">
      {Array.from({ length: 5 }, (_, i) => i + 1).map((num) => {
        const ch = chapters.find((c) => c.number === num);
        const isDone = ch?.feedback != null;
        const isGenerated = ch != null && !isDone;
        return (
          <div
            key={num}
            className={clsx(
              'flex-1 rounded-full transition-colors',
              height === 'sm' ? 'h-1.5' : 'h-2',
              isDone
                ? 'bg-purple-500'
                : isGenerated
                  ? 'bg-purple-500/40 border border-purple-500/60'
                  : 'bg-zinc-800'
            )}
          />
        );
      })}
    </div>
  );
}
