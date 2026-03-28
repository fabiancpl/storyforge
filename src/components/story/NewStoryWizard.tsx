'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { startStory } from '@/lib/actions/story';
import { Genre, Keyword } from '@/lib/types';
import { generateFirstChapter, StreamProgress } from '@/lib/generate-client';
import { GenreCard } from './GenreCard';
import { KeywordSelector } from './KeywordSelector';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ArrowRight, Sparkles, Loader2, Timer } from 'lucide-react';
import { clsx } from 'clsx';
import { t } from '@/lib/i18n';
import { useCountdown } from '@/lib/hooks/useCountdown';

interface Props {
  hasActiveStory: boolean;
  cooldownUntil: string | null;
}

export function NewStoryWizard({ hasActiveStory, cooldownUntil }: Props) {
  const router = useRouter();
  const countdown = useCountdown(cooldownUntil ?? undefined, () => router.refresh());
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedGenre, setSelectedGenre] = useState<Genre | null>(null);
  const [selectedKeywords, setSelectedKeywords] = useState<string[]>([]);
  const [generating, setGenerating] = useState(false);
  const [phase, setPhase] = useState<'idle' | 'streaming' | 'saving'>('idle');
  const [progress, setProgress] = useState<StreamProgress>({ content: '' });
  const [error, setError] = useState<string | null>(null);
  const errorCooldownDate = error?.startsWith('cooldown:') ? error.slice(9) : undefined;
  const errorCountdown = useCountdown(errorCooldownDate);

  const genreKeywords: Keyword[] = selectedGenre
    ? Array.from({ length: 10 }, (_, i) => ({
        id: `${selectedGenre}-${i + 1}`,
        genre: selectedGenre,
        label: t.keywords[`${selectedGenre}-${i + 1}`] ?? '',
      }))
    : [];
  const genreInfo = t.genres.find((g) => g.id === selectedGenre);
  const genreLabel = genreInfo?.label ?? '';

  const SURPRISE_ME_ID = 'surprise-me';
  const isSurpriseMe = selectedKeywords.includes(SURPRISE_ME_ID);

  const toggleKeyword = (id: string) => {
    if (id === SURPRISE_ME_ID) {
      setSelectedKeywords((prev) =>
        prev.includes(SURPRISE_ME_ID) ? [] : [SURPRISE_ME_ID]
      );
    } else {
      if (isSurpriseMe) return;
      setSelectedKeywords((prev) =>
        prev.includes(id)
          ? prev.filter((k) => k !== id)
          : prev.length < 3
          ? [...prev, id]
          : prev
      );
    }
  };

  const handleGenerate = async () => {
    if (!selectedGenre || selectedKeywords.length < 1 || generating) return;
    setGenerating(true);
    setError(null);
    setPhase('streaming');
    setProgress({ content: '' });

    let keywords: Keyword[];
    if (isSurpriseMe) {
      const randomIndex = Math.floor(Math.random() * genreKeywords.length);
      keywords = [genreKeywords[randomIndex]];
    } else {
      keywords = genreKeywords.filter((k) => selectedKeywords.includes(k.id));
    }

    try {
      const result = await generateFirstChapter(selectedGenre, keywords, (p) => {
        setProgress(p);
      });

      setPhase('saving');

      const saveResult = await startStory(
        selectedGenre,
        keywords,
        result.storyTitle,
        result.chapterTitle,
        result.content
      );

      if ('error' in saveResult) {
        setError(saveResult.error);
        setGenerating(false);
        setPhase('idle');
        return;
      }

      router.push(`/story/${saveResult.storyId}/chapter/1`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Generation failed. Please try again.');
      setGenerating(false);
      setPhase('idle');
    }
  };

  if (hasActiveStory) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white transition-colors">
            <ArrowLeft className="w-4 h-4" />
            {t.newStory.backToDashboard}
          </Link>
        </div>
        <div className="text-center py-16">
          <div className="w-16 h-16 rounded-full bg-yellow-900/30 border border-yellow-700/40 flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-7 h-7 text-yellow-400" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">{t.newStory.hasActiveStory}</h1>
          <p className="text-zinc-400 text-sm leading-relaxed">
            {t.newStory.hasActiveStorySubtext}
          </p>
        </div>
      </div>
    );
  }

  if (cooldownUntil && new Date(cooldownUntil) > new Date()) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white transition-colors">
            <ArrowLeft className="w-4 h-4" />
            {t.newStory.backToDashboard}
          </Link>
        </div>
        <div className="text-center py-16">
          <div className="w-16 h-16 rounded-full bg-orange-900/30 border border-orange-700/40 flex items-center justify-center mx-auto mb-4">
            <Timer className="w-7 h-7 text-orange-400" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">{t.newStory.recentlyAbandoned}</h1>
          <p className="text-zinc-400 text-sm leading-relaxed">
            {t.newStory.recentlyAbandonedSubtext(countdown)}
          </p>
        </div>
      </div>
    );
  }

  // Streaming / saving overlay
  if (phase === 'streaming' || phase === 'saving') {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          {progress.storyTitle ? (
            <h1 className="text-2xl font-bold text-white mb-1">{progress.storyTitle}</h1>
          ) : (
            <div className="h-8 w-48 bg-zinc-800 rounded animate-pulse mb-1" />
          )}
          {progress.chapterTitle ? (
            <p className="text-sm text-zinc-400">{progress.chapterTitle}</p>
          ) : (
            <div className="h-4 w-32 bg-zinc-800 rounded animate-pulse" />
          )}
        </div>

        {progress.content ? (
          <div className="relative">
            <div className="text-zinc-300 leading-relaxed whitespace-pre-wrap text-sm max-h-[60vh] overflow-hidden">
              {progress.content}
              {phase === 'streaming' && (
                <span className="inline-block w-0.5 h-4 bg-zinc-400 animate-pulse align-middle ml-0.5" />
              )}
            </div>
            {/* Fade out at the bottom */}
            <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-zinc-950 to-transparent pointer-events-none" />
          </div>
        ) : (
          <div className="space-y-3">
            {[80, 95, 70, 88, 60].map((w, i) => (
              <div key={i} className={`h-4 bg-zinc-800 rounded animate-pulse`} style={{ width: `${w}%` }} />
            ))}
          </div>
        )}

        <div className="mt-6 flex items-center gap-2 text-zinc-500 text-sm">
          <Loader2 className="w-4 h-4 animate-spin" />
          {phase === 'saving' ? t.newStory.saving : t.newStory.writing}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white mb-1">{t.newStory.title}</h1>
        <p className="text-zinc-400 text-sm">
          {t.newStory.stepLabel(step, step === 1 ? t.newStory.stepGenre : t.newStory.stepKeywords)}
        </p>
        <div className="flex gap-1.5 mt-3">
          {[1, 2].map((s) => (
            <div
              key={s}
              className={`h-1 flex-1 rounded-full transition-colors ${
                s <= step ? 'bg-purple-500' : 'bg-zinc-800'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Step 1: Genre */}
      {step === 1 && (
        <div>
          <h2 className="text-base font-medium text-zinc-300 mb-4">
            {t.newStory.genreQuestion}
          </h2>
          <div className="grid sm:grid-cols-3 gap-4 mb-8">
            {t.genres.map((genre) => (
              <GenreCard
                key={genre.id}
                genre={genre}
                selected={selectedGenre === genre.id}
                onSelect={setSelectedGenre}
              />
            ))}
          </div>
          <Button
            onClick={() => selectedGenre && setStep(2)}
            disabled={!selectedGenre}
            className="bg-purple-600 hover:bg-purple-500 text-white gap-2 disabled:opacity-40"
          >
            {t.newStory.continue}
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      )}

      {/* Step 2: Keywords */}
      {step === 2 && selectedGenre && (
        <div>
          <div className="flex items-center gap-3 mb-2">
            <button
              onClick={() => {
                setStep(1);
                setSelectedKeywords([]);
              }}
              className="text-zinc-400 hover:text-white transition-colors"
              aria-label="Back to genre selection"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h2 className="text-base font-medium text-zinc-300">
                {t.newStory.chooseThemes(genreLabel)}
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5">{t.newStory.selectKeywords}</p>
            </div>
          </div>

          <div className="mb-6 mt-4">
            <div className="flex justify-between items-center mb-3">
              <span className="text-sm text-zinc-400">
                {isSurpriseMe ? t.newStory.surpriseMe : t.newStory.selected(selectedKeywords.length)}
              </span>
              {selectedKeywords.length > 0 && (
                <button
                  onClick={() => setSelectedKeywords([])}
                  className="text-xs text-zinc-600 hover:text-zinc-400 transition-colors"
                >
                  {t.newStory.clearAll}
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2 mb-2">
              <button
                onClick={() => toggleKeyword(SURPRISE_ME_ID)}
                className={clsx(
                  'px-3.5 py-2 rounded-full border text-sm font-medium transition-all duration-150 cursor-pointer outline-none',
                  isSurpriseMe
                    ? 'bg-purple-600/30 border-purple-400 text-purple-200'
                    : selectedKeywords.length > 0
                    ? 'bg-zinc-900/40 border-zinc-700/50 text-zinc-600 cursor-not-allowed opacity-40'
                    : 'bg-zinc-800/60 border-zinc-600 text-zinc-400 hover:border-purple-500/60 hover:text-purple-300'
                )}
                disabled={selectedKeywords.length > 0 && !isSurpriseMe}
              >
                ✨ {t.newStory.surpriseMe}
              </button>
            </div>
            <KeywordSelector
              keywords={genreKeywords}
              selected={selectedKeywords}
              onToggle={toggleKeyword}

              disabled={isSurpriseMe}
            />
          </div>

          {error && (
            <p className="text-sm text-red-400 mb-4">
              {error.startsWith('cooldown:')
                ? t.newStory.recentlyAbandonedSubtext(errorCountdown)
                : error}
            </p>
          )}

          <div className="flex items-center gap-4">
            <Button
              onClick={handleGenerate}
              disabled={selectedKeywords.length < 1 || generating}
              className="bg-purple-600 hover:bg-purple-500 text-white gap-2 disabled:opacity-40"
            >
              {generating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {t.newStory.generating}
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  {t.newStory.generate}
                </>
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
