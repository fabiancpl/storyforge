'use client';

import { Keyword } from '@/lib/types';
import { clsx } from 'clsx';

interface KeywordSelectorProps {
  keywords: Keyword[];
  selected: string[];
  onToggle: (id: string) => void;
  disabled?: boolean;
}

const ACTIVE_CLASS = 'bg-purple-600/30 border-purple-400 text-purple-200';

const HOVER_CLASS = 'hover:border-purple-500/60 hover:text-purple-300';

export function KeywordSelector({ keywords, selected, onToggle, disabled }: KeywordSelectorProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {keywords.map((kw) => {
        const isSelected = selected.includes(kw.id);
        return (
          <button
            key={kw.id}
            onClick={() => !disabled && onToggle(kw.id)}
            disabled={disabled && !isSelected}
            className={clsx(
              'px-3.5 py-2 rounded-full border text-sm font-medium transition-all duration-150 outline-none',
              disabled && !isSelected
                ? 'bg-zinc-900/40 border-zinc-700/50 text-zinc-600 cursor-not-allowed opacity-40'
                : isSelected
                ? clsx('cursor-pointer', ACTIVE_CLASS)
                : clsx(
                    'cursor-pointer bg-zinc-800/60 border-zinc-600 text-zinc-400',
                    HOVER_CLASS
                  )
            )}
          >
            {kw.label}
          </button>
        );
      })}
    </div>
  );
}
