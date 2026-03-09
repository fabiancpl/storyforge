'use client';

import { Keyword } from '@/lib/types';
import { clsx } from 'clsx';

interface KeywordSelectorProps {
  keywords: Keyword[];
  selected: string[];
  onToggle: (id: string) => void;
  genreColor: string;
}

const activeColorMap: Record<string, string> = {
  red: 'bg-red-600/30 border-red-400 text-red-200',
  purple: 'bg-purple-600/30 border-purple-400 text-purple-200',
  cyan: 'bg-cyan-600/30 border-cyan-400 text-cyan-200',
};

const hoverMap: Record<string, string> = {
  red: 'hover:border-red-500/60 hover:text-red-300',
  purple: 'hover:border-purple-500/60 hover:text-purple-300',
  cyan: 'hover:border-cyan-500/60 hover:text-cyan-300',
};

export function KeywordSelector({ keywords, selected, onToggle, genreColor }: KeywordSelectorProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {keywords.map((kw) => {
        const isSelected = selected.includes(kw.id);
        return (
          <button
            key={kw.id}
            onClick={() => onToggle(kw.id)}
            className={clsx(
              'px-3.5 py-1.5 rounded-full border text-sm font-medium transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-zinc-950',
              isSelected
                ? activeColorMap[genreColor] ?? 'bg-white/20 border-white text-white'
                : clsx(
                    'bg-zinc-800/60 border-zinc-600 text-zinc-400',
                    hoverMap[genreColor] ?? 'hover:border-white/50 hover:text-white'
                  )
            )}
          >
            {isSelected && <span className="mr-1.5">✓</span>}
            {kw.label}
          </button>
        );
      })}
    </div>
  );
}
