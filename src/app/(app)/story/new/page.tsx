'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/lib/mock-store';
import { GENRES, KEYWORDS } from '@/lib/mock-data';
import { Genre, Keyword, Chapter } from '@/lib/types';
import { GenreCard } from '@/components/story/GenreCard';
import { KeywordSelector } from '@/components/story/KeywordSelector';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ArrowRight, Sparkles, Loader2 } from 'lucide-react';

const MOCK_FIRST_CHAPTERS: Record<Genre, { titleSuffix: string; chapterTitle: string; content: string }> = {
  horror: {
    titleSuffix: 'in the Dark',
    chapterTitle: 'Something Wicked',
    content: `You didn't mean to stay in the house after dark. That was the first mistake—the kind so mundane and ordinary that it barely registers until much later, when you're cataloguing the sequence of decisions that led you here.

The house had been in your family for decades, standing at the edge of town where the streetlights gave up and the road dissolved into gravel. You'd inherited it from a relative you barely knew. The solicitor said the paperwork would take a few weeks. You said you'd have a look around. One look became an afternoon became the slow creep of evening.

The lights didn't work in the east wing.

You told yourself the bulbs were old. The wiring was old. Old houses had old problems. You'd grown up in old houses. You knew the sounds they made, the way they settled in the cold, the drafts that moved through them like slow exhalations.

This was different.

The sound started in the wall on your left—a soft, rhythmic tapping, low and patient, moving downward from the ceiling toward the floor. You stood very still and listened to it complete its descent. Then silence. Then it started again from the top.

Your phone had lost signal sometime in the last hour. You noted this with the hollow feeling of someone who has understood something they would prefer not to.

On the hall table, you found an old photograph face-down. You almost left it there. You didn't.

The faces in the photograph were gathered in a circle in this very room, in what looked like winter—coats, breath-fog, the particular stillness of cold indoor air. They were all looking at something in the center of the frame. Something the photographer had managed, whether deliberately or not, to leave just outside the shot.

Your own face was not in the photograph. That much was certain.

But there was something about the figure at the far right—a posture, a tilt of the head—that made you feel as though whoever it was had been expecting the photograph to eventually end up in your hands.

The tapping in the wall started again.

You made a decision. You weren't sure yet whether it was the right one.

You stayed.`,
  },
  fantasy: {
    titleSuffix: 'and the Forgotten Realm',
    chapterTitle: 'The Map at the Edge of the World',
    content: `The letter arrived on the morning of your twenty-first birthday, which you would later understand was not a coincidence.

It was written on paper that felt older than paper should feel—thick and soft and somehow warm, as though it had been carried a very long way close to a human body. The script was precise and unfamiliar, and yet when you looked at it you found you could read it without difficulty, the way you sometimes read in dreams.

*You have been found*, it said. *Come to the place where the river bends twice before the old mill. Come at dusk. Come alone.*

It was not signed.

You had spent your whole life in this town, in this valley, with these mountains on the horizon that everyone called the Old Teeth and no one went near. You knew every road and every field and every person. The letter was from none of them.

You went.

The river bent twice before the old mill just as the sky turned the colour of embers, and waiting for you on the bank was a woman you had never seen before. She was old in a way that made age seem decorative rather than biological—a detail, rather than a condition. She held a staff of pale wood and she looked at you with the expression of someone completing a very long errand.

"You're late," she said, "by about twenty years. But that was always your family's particular failing."

"I don't know you," you said.

"No," she agreed. "But you know the mark on your hand."

You looked down. On your right palm, a shape you had always thought was a simple birthmark caught the last of the evening light. In that specific illumination, it did not look like a birthmark. It looked like a map. And in the center of the map, a single location marked with a symbol you recognized, impossibly, from dreams you had been having your whole life.

The old mill wheel turned behind her even though the water was still.

"Your kingdom is not lost," the woman said. "Only sleeping. And it has been waiting for someone who can read what was hidden."

She held out her hand, and in it was a key that matched the symbol on your palm exactly.

Somewhere in the mountains, very far away, something enormous breathed.

The adventure, you understood, had been waiting for you a long time. You had simply needed to be old enough to choose it.

You reached out and took the key.`,
  },
  'sci-fi': {
    titleSuffix: 'Protocol Zero',
    chapterTitle: 'Signal in the Static',
    content: `The anomaly appeared at 03:47 station time, which was the kind of hour when only the automated systems were watching and the crew was either sleeping or pretending to.

You weren't sleeping. You rarely did anymore, not properly—just the shallow drift that passed for rest in the second year of a deep-space survey mission when the isolation had become its own kind of atmosphere, something you moved through rather than escaped.

The signal was wrong in ways that took you a moment to articulate. The pattern was too regular for natural interference and too irregular for human transmission. It occupied a frequency range that your ship's communication array wasn't technically designed to monitor, which meant it had been actively seeking a receiver it shouldn't have been able to find.

You ran the standard diagnostics. Standard diagnostics said nothing unusual.

You ran your own diagnostics—the ones you'd built yourself, in the quiet hours, because you'd never entirely trusted the ship's standard procedures. Those told a different story.

The signal was originating from a location the navigation charts marked as empty space. Not *uncharted* space—the charts in that sector were thorough and recent. Not deep-field background. Simply: there, where instruments said nothing was, something was.

You had two choices. Log it through official channels, which would trigger a bureaucratic process that would take three weeks and result in a committee decision to investigate further, at some future date, pending resource availability.

Or you could respond.

The regulations said clearly what you were supposed to do.

Your fingers moved over the console before the regulations had finished stating their case.

The response you sent was simple—just an acknowledgment, a timestamp, a location ping. The kind of signal that said: *I heard you. I'm here. I'm listening.*

The reply came in forty-seven seconds, which meant whatever was sending it was close. Much closer than the charts suggested was possible.

It was not in any language in the ship's database.

But when you read it, somehow, in the way you sometimes understand things in the moment before sleep claims you—you understood it perfectly.

*Finally*, it said. *We've been waiting.*`,
  },
};

function generateStoryTitle(genre: Genre, keywords: Keyword[]): string {
  const genreTitles: Record<Genre, string[]> = {
    horror: ['The Hollowing', 'What Waits', 'The Whispering Dark', 'Something Old', 'The Kept Secret'],
    fantasy: ['The Ashen Crown', 'The Lost Road', 'Before the Dark', 'An Unlikely Quest', 'The Old Magic'],
    'sci-fi': ['Protocol Zero', 'The Last Frequency', 'Ghost Signal', 'Beyond the Charted', 'First Contact'],
  };
  const options = genreTitles[genre];
  return options[Math.floor(Math.random() * options.length)];
}

export default function NewStoryPage() {
  const router = useRouter();
  const { state, startStory, dispatch } = useAppStore();

  const [step, setStep] = useState<1 | 2>(1);
  const [selectedGenre, setSelectedGenre] = useState<Genre | null>(null);
  const [selectedKeywords, setSelectedKeywords] = useState<string[]>([]);
  const [generating, setGenerating] = useState(false);

  const hasActiveStory = state.stories.some((s) => s.status === 'active');

  const genreKeywords = selectedGenre
    ? KEYWORDS.filter((k) => k.genre === selectedGenre)
    : [];

  const genreInfo = GENRES.find((g) => g.id === selectedGenre);

  const toggleKeyword = (id: string) => {
    setSelectedKeywords((prev) =>
      prev.includes(id) ? prev.filter((k) => k !== id) : [...prev, id]
    );
  };

  const handleNext = () => {
    if (selectedGenre) setStep(2);
  };

  const handleBack = () => {
    setStep(1);
    setSelectedKeywords([]);
  };

  const handleGenerate = async () => {
    if (!selectedGenre || selectedKeywords.length < 3) return;
    if (generating) return;

    setGenerating(true);

    // Simulate a brief "generation" delay for UX
    await new Promise((resolve) => setTimeout(resolve, 1200));

    const keywords = KEYWORDS.filter((k) => selectedKeywords.includes(k.id));
    const chapterTemplate = MOCK_FIRST_CHAPTERS[selectedGenre];
    const title = generateStoryTitle(selectedGenre, keywords);
    const storyId = Math.random().toString(36).slice(2, 11);

    const firstChapter: Chapter = {
      id: Math.random().toString(36).slice(2, 11),
      storyId,
      number: 1,
      title: chapterTemplate.chapterTitle,
      content: chapterTemplate.content,
      unlockedAt: new Date().toISOString(),
    };

    // Dispatch START_STORY manually so we know the storyId
    dispatch({
      type: 'START_STORY',
      payload: {
        genre: selectedGenre,
        keywords,
        title,
        firstChapter: { ...firstChapter },
      },
    });

    setGenerating(false);

    // Find the newly created story (it'll be first in the list)
    // We navigate to dashboard and let the user click through, or navigate to chapter 1
    // Since the ID is generated in the reducer, redirect to dashboard
    router.push('/dashboard');
  };

  if (hasActiveStory) {
    return (
      <div className="max-w-lg mx-auto text-center py-16">
        <div className="w-16 h-16 rounded-full bg-yellow-900/30 border border-yellow-700/40 flex items-center justify-center mx-auto mb-4">
          <Sparkles className="w-7 h-7 text-yellow-400" />
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">You have an active story</h1>
        <p className="text-zinc-400 text-sm mb-6 leading-relaxed">
          Finish or abandon your current story before starting a new one. You can only have
          one active story at a time.
        </p>
        <div className="flex gap-3 justify-center">
          <Button
            variant="outline"
            className="border-zinc-700 text-zinc-300 hover:text-white"
            onClick={() => router.push('/dashboard')}
          >
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white mb-1">New Story</h1>
        <p className="text-zinc-400 text-sm">
          Step {step} of 2 — {step === 1 ? 'Choose your genre' : 'Pick your keywords'}
        </p>

        {/* Step indicator */}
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

      {/* Step 1: Genre selection */}
      {step === 1 && (
        <div>
          <h2 className="text-base font-medium text-zinc-300 mb-4">What kind of story calls to you?</h2>
          <div className="grid sm:grid-cols-3 gap-4 mb-8">
            {GENRES.map((genre) => (
              <GenreCard
                key={genre.id}
                genre={genre}
                selected={selectedGenre === genre.id}
                onSelect={setSelectedGenre}
              />
            ))}
          </div>
          <Button
            onClick={handleNext}
            disabled={!selectedGenre}
            className="bg-purple-600 hover:bg-purple-500 text-white gap-2 disabled:opacity-40"
          >
            Continue
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      )}

      {/* Step 2: Keyword selection */}
      {step === 2 && selectedGenre && (
        <div>
          <div className="flex items-center gap-3 mb-2">
            <button
              onClick={handleBack}
              className="text-zinc-400 hover:text-white transition-colors"
              aria-label="Back to genre selection"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h2 className="text-base font-medium text-zinc-300">
                Choose your {genreInfo?.label} themes
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                Select 3–10 keywords to shape your story
              </p>
            </div>
          </div>

          <div className="mb-6 mt-4">
            <div className="flex justify-between items-center mb-3">
              <span className="text-sm text-zinc-400">
                {selectedKeywords.length} selected
                {selectedKeywords.length < 3 && (
                  <span className="text-zinc-600">
                    {' '}
                    (need {3 - selectedKeywords.length} more)
                  </span>
                )}
              </span>
              {selectedKeywords.length > 0 && (
                <button
                  onClick={() => setSelectedKeywords([])}
                  className="text-xs text-zinc-600 hover:text-zinc-400 transition-colors"
                >
                  Clear all
                </button>
              )}
            </div>
            <KeywordSelector
              keywords={genreKeywords}
              selected={selectedKeywords}
              onToggle={toggleKeyword}
              genreColor={genreInfo?.color ?? 'purple'}
            />
          </div>

          <div className="flex items-center gap-4">
            <Button
              onClick={handleGenerate}
              disabled={selectedKeywords.length < 3 || generating}
              className="bg-purple-600 hover:bg-purple-500 text-white gap-2 disabled:opacity-40"
            >
              {generating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating your story...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate Story
                </>
              )}
            </Button>

            {selectedKeywords.length < 3 && (
              <span className="text-xs text-zinc-500">
                Select at least 3 keywords
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
