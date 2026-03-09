'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Star } from 'lucide-react';
import { clsx } from 'clsx';

interface FeedbackFormProps {
  onSubmit: (data: { rating: number; text: string; toneHint?: string }) => void;
  isLastChapter: boolean;
  loading?: boolean;
}

const TONE_HINTS = [
  { value: 'keep', label: 'Keep it the same' },
  { value: 'more-suspense', label: 'More suspense' },
  { value: 'faster-pace', label: 'Faster pace' },
  { value: 'character-depth', label: 'More character depth' },
  { value: 'darker', label: 'Darker tone' },
  { value: 'lighter', label: 'Lighter tone' },
];

export function FeedbackForm({ onSubmit, isLastChapter, loading }: FeedbackFormProps) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [text, setText] = useState('');
  const [toneHint, setToneHint] = useState('');
  const [errors, setErrors] = useState<{ rating?: string; text?: string }>({});

  const validate = () => {
    const newErrors: { rating?: string; text?: string } = {};
    if (rating === 0) newErrors.rating = 'Please select a star rating';
    if (text.trim().length < 10) newErrors.text = 'Feedback must be at least 10 characters';
    if (text.trim().length > 500) newErrors.text = 'Feedback must be under 500 characters';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      rating,
      text: text.trim(),
      toneHint: toneHint && toneHint !== 'none' ? toneHint : undefined,
    });
  };

  const displayRating = hoverRating || rating;

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-zinc-900/60 border border-white/10 rounded-xl p-6 space-y-5"
    >
      <div>
        <h3 className="text-lg font-semibold text-white mb-1">Leave your feedback</h3>
        <p className="text-sm text-zinc-400">
          {isLastChapter
            ? 'You\'ve finished the story! Share your final thoughts.'
            : 'Your feedback shapes the next chapter.'}
        </p>
      </div>

      {/* Star Rating */}
      <div>
        <label className="text-sm font-medium text-zinc-300 block mb-2">Rating *</label>
        <div className="flex items-center gap-0.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              className="p-2 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-yellow-400/50 focus:ring-offset-1 focus:ring-offset-zinc-900 cursor-pointer"
              aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
            >
              <Star
                className={clsx(
                  'w-7 h-7 transition-colors',
                  displayRating >= star
                    ? 'fill-yellow-400 text-yellow-400'
                    : 'text-zinc-600 fill-transparent hover:text-zinc-400'
                )}
              />
            </button>
          ))}
          {rating > 0 && (
            <span className="ml-1 text-sm text-zinc-400 self-center">
              {['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent'][rating]}
            </span>
          )}
        </div>
        {errors.rating && <p className="text-red-400 text-xs mt-1">{errors.rating}</p>}
      </div>

      {/* Text Feedback */}
      <div>
        <label className="text-sm font-medium text-zinc-300 block mb-2">
          Your thoughts *
        </label>
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What did you think of this chapter? What worked, what didn't?"
          className="bg-zinc-800/60 border-white/10 text-white placeholder:text-zinc-500 resize-none min-h-[100px] focus:border-purple-500"
          maxLength={500}
        />
        <div className="flex justify-between items-center mt-1">
          {errors.text ? (
            <p className="text-red-400 text-xs">{errors.text}</p>
          ) : (
            <span />
          )}
          <span
            className={clsx(
              'text-xs ml-auto',
              text.length > 450 ? 'text-yellow-400' : 'text-zinc-500'
            )}
          >
            {text.length}/500
          </span>
        </div>
      </div>

      {/* Tone Hint */}
      {!isLastChapter && (
        <div>
          <label className="text-sm font-medium text-zinc-300 block mb-2">
            Tone hint for next chapter <span className="text-zinc-500">(optional)</span>
          </label>
          <Select value={toneHint} onValueChange={(v) => setToneHint(v ?? '')}>
            <SelectTrigger className="bg-zinc-800/60 border-white/10 text-white focus:border-purple-500 w-full sm:w-72">
              <SelectValue placeholder="Choose a direction..." />
            </SelectTrigger>
            <SelectContent className="bg-zinc-900 border-white/10 text-white">
              <SelectItem value="none" className="hover:bg-white/5 focus:bg-white/10">No preference</SelectItem>
              {TONE_HINTS.map((hint) => (
                <SelectItem
                  key={hint.value}
                  value={hint.value}
                  className="hover:bg-white/5 focus:bg-white/10"
                >
                  {hint.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <Button
        type="submit"
        disabled={loading}
        className="w-full bg-purple-600 hover:bg-purple-500 text-white font-medium h-11"
      >
        {loading ? 'Submitting...' : isLastChapter ? 'Submit Final Review' : 'Submit Feedback'}
      </Button>
    </form>
  );
}
