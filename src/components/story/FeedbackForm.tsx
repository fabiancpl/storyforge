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
import { t } from '@/lib/i18n';

interface FeedbackFormProps {
  onSubmit: (data: { rating: number; text: string; toneHint?: string }) => void;
  isLastChapter: boolean;
  loading?: boolean;
}

export function FeedbackForm({ onSubmit, isLastChapter, loading }: FeedbackFormProps) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [text, setText] = useState('');
  const [toneHint, setToneHint] = useState('');
  const [errors, setErrors] = useState<{ rating?: string; text?: string }>({});

  const validate = () => {
    const newErrors: { rating?: string; text?: string } = {};
    if (rating === 0) newErrors.rating = t.feedback.errors.ratingRequired;
    if (text.trim().length < 10) newErrors.text = t.feedback.errors.textTooShort;
    if (text.trim().length > 500) newErrors.text = t.feedback.errors.textTooLong;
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

  const selectedToneLabel =
    toneHint === 'none'
      ? t.feedback.noPreference
      : t.feedback.toneHints.find((h) => h.value === toneHint)?.label;

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-zinc-900/60 border border-white/10 rounded-xl p-6 space-y-5"
    >
      <div>
        <h3 className="text-lg font-semibold text-white mb-1">{t.feedback.title}</h3>
        <p className="text-sm text-zinc-400">
          {isLastChapter ? t.feedback.lastChapterSubtext : t.feedback.normalSubtext}
        </p>
      </div>

      {/* Star Rating */}
      <div>
        <label className="text-sm font-medium text-zinc-300 block mb-2">{t.feedback.rating}</label>
        <div className="flex items-center gap-0.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              className="p-2 rounded-lg transition-colors focus:outline-none cursor-pointer"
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
              {t.feedback.ratingLabels[rating]}
            </span>
          )}
        </div>
        {errors.rating && <p className="text-red-400 text-xs mt-1">{errors.rating}</p>}
      </div>

      {/* Text Feedback */}
      <div>
        <label className="text-sm font-medium text-zinc-300 block mb-2">
          {t.feedback.thoughts}
        </label>
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t.feedback.placeholder}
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
            {t.feedback.toneHintLabel}{' '}
            <span className="text-zinc-500">{t.feedback.toneHintOptional}</span>
          </label>
          <Select value={toneHint} onValueChange={(v) => setToneHint(v ?? '')}>
            <SelectTrigger className="bg-zinc-800/60 border-white/10 text-white focus:border-purple-500 w-full sm:w-72">
              <SelectValue placeholder={t.feedback.choosePlaceholder}>
                {selectedToneLabel}
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="bg-zinc-900 border-white/10 text-white">
              <SelectItem value="none" className="hover:bg-white/5 focus:bg-white/10">
                {t.feedback.noPreference}
              </SelectItem>
              {t.feedback.toneHints.map((hint) => (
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
        {loading
          ? t.feedback.submitting
          : isLastChapter
            ? t.feedback.submitFinal
            : t.feedback.submit}
      </Button>
    </form>
  );
}
