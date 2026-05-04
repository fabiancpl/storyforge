'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { X } from 'lucide-react';
import { t } from '@/lib/i18n';

export function MigrationNotice() {
  const [visible, setVisible] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Strip the query param without adding to history
    router.replace('/dashboard', { scroll: false });

    const timer = setTimeout(() => setVisible(false), 10000);
    return () => clearTimeout(timer);
  }, [router]);

  if (!visible) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 bg-zinc-800 border border-white/10 text-zinc-200 text-sm px-4 py-3 rounded-xl shadow-lg max-w-sm w-full mx-4">
      <span className="flex-1">{t.dashboard.migrationSkipped}</span>
      <button
        onClick={() => setVisible(false)}
        className="text-zinc-400 hover:text-white transition-colors flex-shrink-0"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
