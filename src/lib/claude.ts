import Anthropic from '@anthropic-ai/sdk';
import { readFileSync, mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';
import { Genre, Keyword, Story } from './types';
import { t } from './i18n';

type ModelParams = {
  model: string;
  max_tokens: number;
  temperature: number;
};

function getModelParams(): ModelParams {
  return {
    model: process.env.STORY_MODEL ?? 'claude-sonnet-4-6',
    max_tokens: process.env.STORY_MAX_TOKENS ? parseInt(process.env.STORY_MAX_TOKENS, 10) : 4096,
    temperature: process.env.STORY_TEMPERATURE ? parseFloat(process.env.STORY_TEMPERATURE) : 1.0,
  };
}

function debugPrompt(systemMessage: string, userMessage: string, params: ModelParams, userId: string): string | null {
  if (!process.env.DEBUG_PROMPTS) return null;
  const dir = join(process.cwd(), 'debug', 'prompts');
  mkdirSync(dir, { recursive: true });
  const timestamp = new Date().toISOString();
  const filepath = join(dir, `${timestamp.replace(/[:.]/g, '-')}.json`);
  const payload = { timestamp, user: userId, ...params, systemMessage, userMessage };
  writeFileSync(filepath, JSON.stringify(payload, null, 2), 'utf-8');
  return filepath;
}

export function saveDebugResponse(filepath: string, response: string): void {
  try {
    const payload = JSON.parse(readFileSync(filepath, 'utf-8'));
    payload.response = response;
    writeFileSync(filepath, JSON.stringify(payload, null, 2), 'utf-8');
  } catch {
    // non-critical — ignore errors writing debug files
  }
}

function loadSystemPrompt(): string {
  if (process.env.STORY_PROMPT_FILE) {
    return readFileSync(process.env.STORY_PROMPT_FILE, 'utf-8');
  }
  const locale = process.env.NEXT_PUBLIC_APP_LOCALE ?? 'en';
  return readFileSync(join(process.cwd(), `prompts/story.${locale}.md`), 'utf-8');
}

function buildFirstChapterPrompt(genre: Genre, keywords: Keyword[]): string {
  const p = t.promptLabels;
  const genreLabel = t.genres.find((g) => g.id === genre)?.label ?? genre;
  const keywordList = keywords.map((k) => k.label).join(' · ');
  return `${p.genre}: ${genreLabel}\n${p.keywords}: ${keywordList}\n\n${p.writeFirstChapter}`;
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

  const genreLabel = t.genres.find((g) => g.id === story.genre)?.label ?? story.genre;
  return [
    `${p.genre}: ${genreLabel}`,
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

export type ChapterStream = {
  stream: ReturnType<Anthropic['messages']['stream']>;
  debugFile: string | null;
};

export function createFirstChapterStream(
  genre: Genre,
  keywords: Keyword[],
  userId: string
): ChapterStream {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error('ANTHROPIC_API_KEY is not set');
  }
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const params = getModelParams();
  const systemMessage = loadSystemPrompt();
  const userMessage = buildFirstChapterPrompt(genre, keywords);
  const debugFile = debugPrompt(systemMessage, userMessage, params, userId);
  return { stream: client.messages.stream({ ...params, system: systemMessage, messages: [{ role: 'user', content: userMessage }] }), debugFile };
}

export function createNextChapterStream(
  story: Story,
  chapterNumber: number,
  userId: string
): ChapterStream {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error('ANTHROPIC_API_KEY is not set');
  }
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const params = getModelParams();
  const systemMessage = loadSystemPrompt();
  const userMessage = buildNextChapterPrompt(story, chapterNumber);
  const debugFile = debugPrompt(systemMessage, userMessage, params, userId);
  return { stream: client.messages.stream({ ...params, system: systemMessage, messages: [{ role: 'user', content: userMessage }] }), debugFile };
}
