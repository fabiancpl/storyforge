'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { abandonStory } from '@/lib/actions/story';
import { Button } from '@/components/ui/button';
import { XCircle } from 'lucide-react';
import { t } from '@/lib/i18n';

export function AbandonConfirm({
  onConfirm,
  onCancel,
  loading,
}: {
  onConfirm: () => void;
  onCancel: () => void;
  loading: boolean;
}) {
  return (
    <div className="flex items-center gap-3 bg-red-950/30 border border-red-800/40 rounded-xl p-4">
      <XCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
      <p className="text-xs text-red-300 flex-1">{t.chapter.abandonConfirmText}</p>
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-shrink-0">
        <Button
          size="sm"
          onClick={onConfirm}
          disabled={loading}
          className="sm:order-2 bg-red-700 hover:bg-red-600 text-white text-xs min-w-[90px]"
        >
          {loading ? (
            <>
              <span className="inline-block w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              {t.chapter.abandoning}
            </>
          ) : (
            t.chapter.abandonConfirm
          )}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={onCancel}
          disabled={loading}
          className="text-zinc-400 hover:text-white text-xs"
        >
          {t.chapter.abandonCancel}
        </Button>
      </div>
    </div>
  );
}

export function AbandonStoryButton({ storyId }: { storyId: string }) {
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);
  const [abandoning, setAbandoning] = useState(false);

  const handleAbandon = async () => {
    setAbandoning(true);
    await abandonStory(storyId);
    router.push('/dashboard');
  };

  if (confirm) {
    return (
      <AbandonConfirm
        onConfirm={handleAbandon}
        onCancel={() => setConfirm(false)}
        loading={abandoning}
      />
    );
  }

  return (
    <div className="flex justify-center">
      <Button
        size="sm"
        variant="ghost"
        onClick={() => setConfirm(true)}
        className="text-zinc-500 hover:text-red-400 hover:bg-red-950/30 text-xs gap-1"
      >
        <XCircle className="w-3.5 h-3.5" />
        {t.chapter.abandonStory}
      </Button>
    </div>
  );
}
