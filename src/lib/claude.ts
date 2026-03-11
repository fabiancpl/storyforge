import Anthropic from '@anthropic-ai/sdk';
import { readFileSync } from 'fs';
import { join } from 'path';
import { Genre, Keyword, Story } from './types';

function loadSystemPrompt(): string {
  const promptPath =
    process.env.STORY_PROMPT_FILE ?? join(process.cwd(), 'prompts/story.md');
  return readFileSync(promptPath, 'utf-8');
}

function getModel(): string {
  return process.env.STORY_MODEL ?? 'claude-sonnet-4-6';
}

function buildFirstChapterPrompt(genre: Genre, keywords: Keyword[]): string {
  const keywordList = keywords.map((k) => k.label).join(' · ');
  return `Genre: ${genre}\nKeywords: ${keywordList}\n\nWrite the story title and Chapter 1.`;
}

function buildNextChapterPrompt(story: Story, chapterNumber: number): string {
  const keywordList = story.keywords.map((k) => k.label).join(' · ');

  const previousChapters = story.chapters
    .filter((c) => c.number < chapterNumber)
    .map((c) => {
      let section = `Chapter ${c.number} — ${c.title}:\n${c.content}`;
      if (c.feedback) {
        section += `\n\nReader feedback (${c.feedback.rating}/5 stars): "${c.feedback.text}"`;
        if (c.feedback.toneHint) {
          const toneLabels: Record<string, string> = {
            keep: 'Keep it the same',
            'more-suspense': 'More suspense',
            'faster-pace': 'Faster pace',
            'character-depth': 'More character depth',
            darker: 'Darker tone',
            lighter: 'Lighter tone',
          };
          section += `\nTone hint for next chapter: ${toneLabels[c.feedback.toneHint] ?? c.feedback.toneHint}`;
        }
      }
      return section;
    })
    .join('\n\n---\n\n');

  return [
    `Genre: ${story.genre}`,
    `Keywords: ${keywordList}`,
    `Story title: ${story.title}`,
    `Writing: Chapter ${chapterNumber} of 5`,
    '',
    'Previous chapters:',
    previousChapters,
    '',
    `Now write Chapter ${chapterNumber}.`,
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
