'use client';

import { useState, useEffect } from 'react';
import { t } from '@/lib/i18n';

export function useCountdown(isoDate: string | undefined, onExpire?: () => void): string {
  const calc = () => {
    if (!isoDate) return '';
    const diff = new Date(isoDate).getTime() - Date.now();
    if (diff <= 0) return t.chapter.availableNow;
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    return `${h}h ${m}m ${s}s`;
  };

  const [label, setLabel] = useState(calc);

  useEffect(() => {
    if (!isoDate) return;
    const id = setInterval(() => {
      const next = calc();
      setLabel(next);
      if (next === t.chapter.availableNow) {
        clearInterval(id);
        onExpire?.();
      }
    }, 1_000);
    return () => clearInterval(id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isoDate]);

  return label;
}
