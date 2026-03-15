'use client';

import { GenreInfo } from '@/lib/mock-data';
import { Genre } from '@/lib/types';
import { clsx } from 'clsx';
import { t } from '@/lib/i18n';

interface GenreCardProps {
  genre: GenreInfo;
  selected: boolean;
  onSelect: (genre: Genre) => void;
}

const colorMap: Record<string, string> = {
  red: 'border-red-500/60 bg-red-900/20 shadow-red-900/20',
  purple: 'border-purple-500/60 bg-purple-900/20 shadow-purple-900/20',
  cyan: 'border-cyan-500/60 bg-cyan-900/20 shadow-cyan-900/20',
};

const hoverMap: Record<string, string> = {
  red: 'hover:border-red-400/70 hover:bg-red-900/30',
  purple: 'hover:border-purple-400/70 hover:bg-purple-900/30',
  cyan: 'hover:border-cyan-400/70 hover:bg-cyan-900/30',
};

const selectedRingMap: Record<string, string> = {
  red: 'ring-2 ring-red-500',
  purple: 'ring-2 ring-purple-500',
  cyan: 'ring-2 ring-cyan-500',
};

const labelColorMap: Record<string, string> = {
  red: 'text-red-400',
  purple: 'text-purple-400',
  cyan: 'text-cyan-400',
};

export function GenreCard({ genre, selected, onSelect }: GenreCardProps) {
  return (
    <button
      onClick={() => onSelect(genre.id)}
      className={clsx(
        'relative w-full text-left rounded-xl border p-5 transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950',
        colorMap[genre.color] ?? 'border-white/20 bg-white/5',
        hoverMap[genre.color] ?? 'hover:bg-white/10',
        selected
          ? selectedRingMap[genre.color] ?? 'ring-2 ring-white'
          : 'shadow-lg'
      )}
    >
      {selected && (
        <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
          <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
              clipRule="evenodd"
            />
          </svg>
        </div>
      )}
      <div className="text-3xl mb-3">{genre.emoji}</div>
      <h3 className={clsx('text-lg font-bold mb-1', labelColorMap[genre.color] ?? 'text-white')}>
        {t.genres[genre.id]?.label ?? genre.label}
      </h3>
      <p className="text-sm text-zinc-400 leading-relaxed">
        {t.genres[genre.id]?.description ?? genre.description}
      </p>
    </button>
  );
}
