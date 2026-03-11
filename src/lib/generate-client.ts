import { Genre, Keyword } from './types';

export interface GenerateFirstResult {
  storyTitle: string;
  chapterTitle: string;
  content: string;
}

export interface GenerateNextResult {
  chapterTitle: string;
  content: string;
}

export interface StreamProgress {
  storyTitle?: string;
  chapterTitle?: string;
  content: string;
}

/**
 * Parse accumulated stream text, extracting XML tags and content.
 * Tags expected: <story-title>, <chapter-title>, followed by prose content.
 */
function parseAccumulated(text: string): StreamProgress {
  const storyTitleMatch = text.match(/<story-title>([\s\S]*?)<\/story-title>/);
  const chapterTitleMatch = text.match(/<chapter-title>([\s\S]*?)<\/chapter-title>/);

  const lastTagEnd = text.lastIndexOf('</chapter-title>');
  const content =
    lastTagEnd >= 0 ? text.slice(lastTagEnd + '</chapter-title>'.length).trimStart() : '';

  return {
    storyTitle: storyTitleMatch?.[1]?.trim(),
    chapterTitle: chapterTitleMatch?.[1]?.trim(),
    content,
  };
}

async function streamGenerate(
  body: { type: 'first'; genre: Genre; keywords: Keyword[] } | { type: 'next'; storyId: string },
  onProgress: (progress: StreamProgress) => void
): Promise<StreamProgress> {
  const response = await fetch('/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Generation failed (${response.status})`);
  }

  if (!response.body) {
    throw new Error('No response body');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let accumulated = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    accumulated += decoder.decode(value, { stream: true });
    onProgress(parseAccumulated(accumulated));
  }

  // Flush any remaining bytes
  accumulated += decoder.decode();
  const final = parseAccumulated(accumulated);
  onProgress(final);
  return final;
}

export async function generateFirstChapter(
  genre: Genre,
  keywords: Keyword[],
  onProgress: (progress: StreamProgress) => void
): Promise<GenerateFirstResult> {
  const result = await streamGenerate({ type: 'first', genre, keywords }, onProgress);
  return {
    storyTitle: result.storyTitle ?? 'Untitled Story',
    chapterTitle: result.chapterTitle ?? 'Chapter 1',
    content: result.content,
  };
}

export async function generateNextChapter(
  storyId: string,
  onProgress: (progress: StreamProgress) => void
): Promise<GenerateNextResult> {
  const result = await streamGenerate({ type: 'next', storyId }, onProgress);
  return {
    chapterTitle: result.chapterTitle ?? 'Next Chapter',
    content: result.content,
  };
}
