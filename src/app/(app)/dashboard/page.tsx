import Link from 'next/link';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { getActiveStory, getAllStories } from '@/lib/queries/stories';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Plus, Star, Sparkles, Tag, MessageSquare } from 'lucide-react';
import { clsx } from 'clsx';
import { t } from '@/lib/i18n';
import { genreBadgeMap } from '@/lib/genre-styles';
import { ActiveStoryCard } from '@/components/story/ActiveStoryCard';
import { MigrationNotice } from '@/components/dashboard/MigrationNotice';

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const session = await auth();
  if (!session) redirect('/');

  const { notice } = await searchParams;
  const [activeStory, stories] = await Promise.all([
    getActiveStory(session.user.id),
    getAllStories(session.user.id),
  ]);

  const recentCompleted = stories
    .filter((s) => s.status === 'completed')
    .sort(
      (a, b) =>
        new Date(b.completedAt ?? 0).getTime() - new Date(a.completedAt ?? 0).getTime()
    )[0];

  const isNewUser = stories.length === 0;
  const firstName = session.user.name?.split(' ')[0] ?? 'there';

  return (
    <>
    <div
      className={
        isNewUser
          ? 'flex flex-col gap-8 min-h-[calc(100svh-11rem)] lg:block lg:min-h-0 lg:space-y-8'
          : 'space-y-8'
      }
    >
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight">
          {t.dashboard.welcomeBack(firstName)}
        </h1>
        <p className="text-zinc-400 mt-1 text-sm">
          {isNewUser ? t.dashboard.firstStoryPrompt : t.dashboard.storyWaiting}
        </p>
      </div>

      {/* New user onboarding */}
      {isNewUser && (
        <div className="flex-1 flex items-center lg:block">
          <Card className="w-full bg-gradient-to-br from-purple-900/30 to-zinc-900/60 border-purple-500/20">
          <CardContent>
            <div className="flex items-start gap-4">
              
              <div className="flex-1">
                <ul className="space-y-2.5 mb-6">
                  {[
                    { icon: <Sparkles className="w-4 h-4 text-purple-400 flex-shrink-0" />, text: t.dashboard.onboarding.items[0] },
                    { icon: <Tag className="w-4 h-4 text-cyan-400 flex-shrink-0" />, text: t.dashboard.onboarding.items[1] },
                    { icon: <BookOpen className="w-4 h-4 text-green-400 flex-shrink-0" />, text: t.dashboard.onboarding.items[2] },
                    { icon: <MessageSquare className="w-4 h-4 text-yellow-400 flex-shrink-0" />, text: t.dashboard.onboarding.items[3] },
                  ].map(({ icon, text }) => (
                    <li key={text} className="flex items-center gap-2.5 text-sm text-zinc-300">
                      {icon}
                      <span>{text}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/story/new">
                  <Button className="bg-purple-600 hover:bg-purple-500 text-white gap-2">
                    <Plus className="w-4 h-4" />
                    {t.dashboard.onboarding.cta}
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
          </Card>
        </div>
      )}

      {/* Active story */}
      {activeStory && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <h2 className="text-base font-semibold text-white">{t.dashboard.currentStory}</h2>
          </div>
          <ActiveStoryCard story={activeStory} />
        </div>
      )}

      {/* No active story but has history */}
      {!activeStory && !isNewUser && (
        <Card className="bg-zinc-900/60 border-white/10 border-dashed">
          <CardContent className="pt-6 text-center py-10">
                <h3 className="text-base font-medium text-white mb-3">{t.dashboard.nextAdventure}</h3>
            <Link href="/story/new" className="w-12 h-12 rounded-full bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center mx-auto transition-colors">
              <Plus className="w-5 h-5 text-zinc-400" />
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Recent completed */}
      {recentCompleted && (
        <div>
          <h2 className="text-base font-semibold text-white mb-3">{t.dashboard.recentCompleted}</h2>
          <Card className="bg-zinc-900/60 border-white/10">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-sm font-medium text-white truncate">{recentCompleted.title}</h3>
                  <Badge
                    variant="outline"
                    className={clsx('border', genreBadgeMap[recentCompleted.genre])}
                  >
                    {t.genres.find((g) => g.id === recentCompleted.genre)?.emoji}{' '}
                    {t.genres.find((g) => g.id === recentCompleted.genre)?.label}
                  </Badge>
                  <div className="flex items-center gap-1 text-yellow-400">
                    <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                    <span className="text-xs font-medium">
                      {(
                        recentCompleted.chapters
                          .filter((c) => c.feedback)
                          .reduce((s, c) => s + (c.feedback?.rating ?? 0), 0) /
                        recentCompleted.chapters.filter((c) => c.feedback).length
                      ).toFixed(1)}
                    </span>
                  </div>
                </div>
                <Link href={`/story/${recentCompleted.id}`}>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-zinc-700 text-zinc-400 hover:text-white flex-shrink-0"
                  >
                    {t.dashboard.overview}
                  </Button>
                </Link>
              </div>
            </CardHeader>
          </Card>
        </div>
      )}
    </div>
    {notice === 'story_kept' && <MigrationNotice />}
    </>
  );
}
