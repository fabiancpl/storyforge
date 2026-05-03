import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

function getOrigin(request: NextRequest): string {
  if (process.env.NEXT_PUBLIC_APP_URL) return process.env.NEXT_PUBLIC_APP_URL;
  const proto = request.headers.get('x-forwarded-proto') ?? 'http';
  const host = request.headers.get('host') ?? 'localhost:3000';
  return `${proto}://${host}`;
}

function redirectTo(path: string, request: NextRequest, deleteCookie = false): NextResponse {
  const response = NextResponse.redirect(new URL(path, getOrigin(request)));
  if (deleteCookie) response.cookies.delete('guest_story_token');
  return response;
}

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session) return redirectTo('/', request);

  const guestToken = request.cookies.get('guest_story_token')?.value;
  if (!guestToken) return redirectTo('/dashboard', request);

  const userId = session.user.id;

  const existingStory = await prisma.story.findFirst({
    where: { userId },
    select: { id: true },
  });

  if (existingStory) {
    // User already has stories — skip migration, leave guest story for orphan cleanup
    return redirectTo('/dashboard?notice=story_kept', request, true);
  }

  // Migrate: claim the guest story
  await prisma.story.updateMany({
    where: { guestToken, userId: null },
    data: { userId, guestToken: null },
  });

  return redirectTo('/dashboard', request, true);
}
