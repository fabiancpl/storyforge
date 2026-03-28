'use client';

import { useRef, useLayoutEffect, useState } from 'react';
import { Story } from '@/lib/types';
import { clsx } from 'clsx';

export function KeywordList({ keywords }: { keywords: Story['keywords'] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const badgeRef = useRef<HTMLSpanElement | null>(null);
  const [phase, setPhase] = useState<'init' | 'refine' | 'done'>('init');
  const [cutoff, setCutoff] = useState(keywords.length);

  // Reset when keywords change
  useLayoutEffect(() => {
    setCutoff(keywords.length);
    setPhase('init');
  }, [keywords]);

  // Phase 1: all items visible — find first item that wraps to row 2
  useLayoutEffect(() => {
    if (phase !== 'init') return;
    const first = itemRefs.current[0];
    if (!first) return;
    const baseTop = first.offsetTop;
    let result = keywords.length;
    for (let i = 1; i < keywords.length; i++) {
      const el = itemRefs.current[i];
      if (el && el.offsetTop > baseTop) { result = i; break; }
    }
    setCutoff(result);
    setPhase(result < keywords.length ? 'refine' : 'done');
  });

  // Phase 2: items 0..cutoff-1 visible + badge rendered — check if badge itself wraps
  useLayoutEffect(() => {
    if (phase !== 'refine') return;
    const badge = badgeRef.current;
    const first = itemRefs.current[0];
    if (badge && first && badge.offsetTop > first.offsetTop) {
      setCutoff(prev => Math.max(0, prev - 1));
    }
    setPhase('done');
  });

  // Re-measure on container resize
  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const ro = new ResizeObserver(() => {
      setCutoff(keywords.length);
      setPhase('init');
    });
    ro.observe(container);
    return () => ro.disconnect();
  }, [keywords.length]);

  const overflow = keywords.length - cutoff;

  return (
    <div ref={containerRef} className="flex flex-wrap gap-1">
      {keywords.map((kw, i) => (
        <span
          key={kw.id}
          ref={(el) => { itemRefs.current[i] = el; }}
          className={clsx(
            'text-xs px-2 py-0.5 bg-zinc-800/80 text-zinc-400 rounded-full border border-zinc-700/50',
            phase !== 'init' && i >= cutoff && 'hidden'
          )}
        >
          {kw.label}
        </span>
      ))}
      {phase !== 'init' && overflow > 0 && (
        <span
          ref={badgeRef}
          className="text-xs px-2 py-0.5 bg-zinc-800/80 text-zinc-400 rounded-full border border-zinc-700/50"
        >
          +{overflow}
        </span>
      )}
    </div>
  );
}
