import { NextRequest } from 'next/server';
import { auth } from '@/auth';
import { getStoryById } from '@/lib/queries/stories';
import { createFirstChapterStream, createNextChapterStream, saveDebugResponse } from '@/lib/claude';
import { Genre, Keyword } from '@/lib/types';

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return new Response('Invalid JSON', { status: 400 });
  }

  if (!body || typeof body !== 'object') {
    return new Response('Invalid request body', { status: 400 });
  }

  const { type } = body as Record<string, unknown>;

  try {
    if (type === 'first') {
      const { genre, keywords } = body as { genre: Genre; keywords: Keyword[] };
      if (!genre || !Array.isArray(keywords)) {
        return new Response('Missing genre or keywords', { status: 400 });
      }
      const session = await auth();
      const { stream, debugFile } = createFirstChapterStream(genre, keywords, session?.user?.id ?? null);
      return streamResponse(stream, debugFile);
    }

    if (type === 'next') {
      const session = await auth();
      if (!session) {
        return new Response('Unauthorized', { status: 401 });
      }

      const { storyId } = body as { storyId: string };
      if (!storyId) {
        return new Response('Missing storyId', { status: 400 });
      }

      const story = await getStoryById(storyId, session.user.id);
      if (!story) {
        return new Response('Story not found', { status: 404 });
      }
      if (story.status !== 'active') {
        return new Response('Story is not active', { status: 400 });
      }
      if (!story.nextChapterAvailableAt) {
        return new Response('Submit feedback for the current chapter first', { status: 400 });
      }
      if (new Date(story.nextChapterAvailableAt) > new Date()) {
        return new Response('Chapter not available yet', { status: 400 });
      }

      const chapterNumber = story.currentChapter + 1;
      if (chapterNumber > 5) {
        return new Response('No more chapters available', { status: 400 });
      }

      const { stream, debugFile } = createNextChapterStream(story, chapterNumber, session.user.id);
      return streamResponse(stream, debugFile);
    }

    return new Response('Invalid type — must be "first" or "next"', { status: 400 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Generation failed';
    return new Response(message, { status: 500 });
  }
}

function streamResponse(
  anthropicStream: ReturnType<typeof createFirstChapterStream>['stream'],
  debugFile: string | null
): Response {
  const encoder = new TextEncoder();

  const readable = new ReadableStream({
    async start(controller) {
      const chunks: string[] = [];
      try {
        for await (const event of anthropicStream) {
          if (
            event.type === 'content_block_delta' &&
            event.delta.type === 'text_delta'
          ) {
            chunks.push(event.delta.text);
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        if (debugFile) saveDebugResponse(debugFile, chunks.join(''));
        controller.close();
      } catch (err) {
        controller.error(err);
      }
    },
  });

  return new Response(readable, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
