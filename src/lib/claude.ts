import Anthropic from '@anthropic-ai/sdk';
import { readFileSync } from 'fs';
import { join } from 'path';
import { Genre, Keyword, Story } from './types';
import { t } from './i18n';

function loadSystemPrompt(): string {
  if (process.env.STORY_PROMPT_FILE) {
    return readFileSync(process.env.STORY_PROMPT_FILE, 'utf-8');
  }
  const locale = process.env.NEXT_PUBLIC_APP_LOCALE ?? 'en';
  return readFileSync(join(process.cwd(), `prompts/story.${locale}.md`), 'utf-8');
}

function getModel(): string {
  return process.env.STORY_MODEL ?? 'claude-sonnet-4-6';
}

function buildFirstChapterPrompt(genre: Genre, keywords: Keyword[]): string {
  const p = t.promptLabels;
  const keywordList = keywords.map((k) => k.label).join(' · ');
  return `${p.genre}: ${genre}\n${p.keywords}: ${keywordList}\n\n${p.writeFirstChapter}`;
}

function buildNextChapterPrompt(story: Story, chapterNumber: number): string {
  const p = t.promptLabels;
  const keywordList = story.keywords.map((k) => k.label).join(' · ');

  const previousChapters = story.chapters
    .filter((c) => c.number < chapterNumber)
    .map((c) => {
      let section = `${p.chapterOf(c.number)} — ${c.title}:\n${c.content}`;
      if (c.feedback) {
        section += `\n\n${p.readerFeedback(c.feedback.rating)}: "${c.feedback.text}"`;
        if (c.feedback.toneHint) {
          const label = p.toneHints[c.feedback.toneHint] ?? c.feedback.toneHint;
          section += `\n${p.toneHintLabel}: ${label}`;
        }
      }
      return section;
    })
    .join('\n\n---\n\n');

  return [
    `${p.genre}: ${story.genre}`,
    `${p.keywords}: ${keywordList}`,
    `${p.storyTitle}: ${story.title}`,
    `Writing: ${p.chapterOf(chapterNumber)}`,
    '',
    `${p.previousChapters}:`,
    previousChapters,
    '',
    p.writeChapter(chapterNumber),
  ].join('\n');
}

export function createFirstChapterStream(
  genre: Genre,
  keywords: Keyword[]
): ReturnType<Anthropic['messages']['stream']> {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error('ANTHROPIC_API_KEY is not set');
  }
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  return client.messages.stream({
    model: getModel(),
    max_tokens: 2048,
    system: loadSystemPrompt(),
    messages: [{ role: 'user', content: buildFirstChapterPrompt(genre, keywords) }],
  });
}

export function createNextChapterStream(
  story: Story,
  chapterNumber: number
): ReturnType<Anthropic['messages']['stream']> {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error('ANTHROPIC_API_KEY is not set');
  }
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  return client.messages.stream({
    model: getModel(),
    max_tokens: 2048,
    system: loadSystemPrompt(),
    messages: [{ role: 'user', content: buildNextChapterPrompt(story, chapterNumber) }],
  });
}
