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

type MessageParam = Anthropic.MessageParam;

function getModelParams(): ModelParams {
  return {
    model: process.env.STORY_MODEL ?? 'claude-sonnet-4-6',
    max_tokens: process.env.STORY_MAX_TOKENS ? parseInt(process.env.STORY_MAX_TOKENS, 10) : 4096,
    temperature: process.env.STORY_TEMPERATURE ? parseFloat(process.env.STORY_TEMPERATURE) : 1.0,
  };
}

function debugPrompt(system: string, messages: MessageParam[], params: ModelParams, userId: string | null): string | null {
  if (!process.env.DEBUG_PROMPTS) return null;
  const dir = join(process.cwd(), 'debug', 'prompts');
  mkdirSync(dir, { recursive: true });
  const timestamp = new Date().toISOString();
  const filepath = join(dir, `${timestamp.replace(/[:.]/g, '-')}.json`);
  const payload = { timestamp, user: userId ?? 'guest', ...params, system, messages };
  writeFileSync(filepath, JSON.stringify(payload, null, 2), 'utf-8');
  return filepath;
}

export function saveDebugResponse(filepath: string, response: string): void {
  try {
    const payload = JSON.parse(readFileSync(filepath, 'utf-8')) as { messages: MessageParam[] };
    payload.messages = [...payload.messages, { role: 'assistant', content: response }];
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

/**
 * Builds a multi-turn message array for generating a subsequent chapter.
 *
 * For chapter N, the conversation history is reconstructed as:
 *   user    → "write chapter 1"
 *   assistant → <story-title>...</story-title><chapter-title>...</chapter-title>\n\n[chapter 1 content]
 *   user    → "[feedback for chapter 1]\n\nNow write Chapter 2."
 *   assistant → <chapter-title>...</chapter-title>\n\n[chapter 2 content]
 *   ...
 *   user    → "[feedback for chapter N-1]\n\nNow write Chapter N."
 */
function buildNextChapterMessages(story: Story, chapterNumber: number): MessageParam[] {
  const p = t.promptLabels;
  const genreLabel = t.genres.find((g) => g.id === story.genre)?.label ?? story.genre;
  const keywordList = story.keywords.map((k) => k.label).join(' · ');

  const messages: MessageParam[] = [];

  // First turn: request chapter 1
  messages.push({
    role: 'user',
    content: `${p.genre}: ${genreLabel}\n${p.keywords}: ${keywordList}\n\n${p.writeFirstChapter}`,
  });

  // For each previous chapter, add the assistant response and the next user turn
  const previousChapters = story.chapters
    .filter((c) => c.number < chapterNumber)
    .sort((a, b) => a.number - b.number);

  for (const chapter of previousChapters) {
    // Assistant: reconstruct the chapter as it was originally generated
    const assistantContent =
      chapter.number === 1
        ? `<story-title>${story.title}</story-title>\n<chapter-title>${chapter.title}</chapter-title>\n\n${chapter.content}`
        : `<chapter-title>${chapter.title}</chapter-title>\n\n${chapter.content}`;
    messages.push({ role: 'assistant', content: assistantContent });

    // User: feedback for this chapter + request for next chapter
    const nextChapterNum = chapter.number + 1;
    let userContent = '';
    if (chapter.feedback) {
      userContent += `${p.readerFeedback(chapter.feedback.rating)}: "${chapter.feedback.text}"`;
      if (chapter.feedback.toneHint) {
        const label = p.toneHints[chapter.feedback.toneHint] ?? chapter.feedback.toneHint;
        userContent += `\n${p.toneHintLabel}: ${label}`;
      }
      userContent += '\n\n';
    }
    userContent += p.writeChapter(nextChapterNum);
    messages.push({ role: 'user', content: userContent });
  }

  return messages;
}

export type ChapterStream = {
  stream: ReturnType<Anthropic['messages']['stream']>;
  debugFile: string | null;
};

export function createFirstChapterStream(
  genre: Genre,
  keywords: Keyword[],
  userId: string | null
): ChapterStream {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error('ANTHROPIC_API_KEY is not set');
  }
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const params = getModelParams();
  const system = loadSystemPrompt();
  const messages: MessageParam[] = [{ role: 'user', content: buildFirstChapterPrompt(genre, keywords) }];
  const debugFile = debugPrompt(system, messages, params, userId);
  return { stream: client.messages.stream({ ...params, system, messages }), debugFile };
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
  const system = loadSystemPrompt();
  const messages = buildNextChapterMessages(story, chapterNumber);
  const debugFile = debugPrompt(system, messages, params, userId);
  return { stream: client.messages.stream({ ...params, system, messages }), debugFile };
}
