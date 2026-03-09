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
              'px-3.5 py-2 rounded-full border text-sm font-medium transition-all duration-150 cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-zinc-950',
              isSelected
                ? activeColorMap[genreColor] ?? 'bg-white/20 border-white text-white'
                : clsx(
                    'bg-zinc-800/60 border-zinc-600 text-zinc-400',
                    hoverMap[genreColor] ?? 'hover:border-white/50 hover:text-white'
                  )
            )}
          >
            {isSelected && (
            <svg className="w-3 h-3 mr-1 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          )}
            {kw.label}
          </button>
        );
      })}
    </div>
  );
}
