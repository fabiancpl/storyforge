import Link from 'next/link';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { getActiveStory, getAllStories } from '@/lib/queries/stories';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  BookOpen,
  Clock,
  Plus,
  Star,
  CheckCircle,
  AlertCircle,
  Sparkles,
  Timer,
  Tag,
  MessageSquare,
} from 'lucide-react';
import { clsx } from 'clsx';
import { GENRES } from '@/lib/mock-data';
import { Story } from '@/lib/types';
import { t } from '@/lib/i18n';

const genreBadgeMap: Record<string, string> = {
  horror: 'bg-red-900/40 text-red-300 border-red-700/40',
  fantasy: 'bg-purple-900/40 text-purple-300 border-purple-700/40',
  'sci-fi': 'bg-cyan-900/40 text-cyan-300 border-cyan-700/40',
};

function formatCountdown(isoDate: string): string {
  const diff = new Date(isoDate).getTime() - Date.now();
  if (diff <= 0) return t.dashboard.status.availableNow;
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  return `${h}h ${m}m`;
}

function ActiveStoryCard({ story }: { story: Story }) {
  const genre = GENRES.find((g) => g.id === story.genre);
  const genreLabel = t.genres[story.genre]?.label ?? genre?.label;
  const currentChapter = story.chapters.find((c) => c.number === story.currentChapter);
  const hasFeedback = currentChapter?.feedback != null;
  const progressPct = (story.currentChapter / 5) * 100;

  const nextAvailable = story.nextChapterAvailableAt
    ? new Date(story.nextChapterAvailableAt)
    : null;
  const isOnCooldown = nextAvailable && nextAvailable > new Date();
  const isComplete = story.currentChapter >= 5 && hasFeedback;

  let statusBanner: {
    icon: React.ReactNode;
    text: string;
    subtext: string;
    color: string;
    cta?: { label: string; href: string };
    ctaDisabled?: boolean;
  };

  if (!hasFeedback) {
    statusBanner = {
      icon: <AlertCircle className="w-4 h-4" />,
      text: t.dashboard.status.feedbackRequired,
      subtext: t.dashboard.status.feedbackSubtext,
      color: 'text-yellow-400',
      cta: { label: t.dashboard.status.giveFeedback, href: `/story/${story.id}/chapter/${story.currentChapter}` },
    };
  } else if (isComplete) {
    statusBanner = {
      icon: <CheckCircle className="w-4 h-4" />,
      text: t.dashboard.status.storyComplete,
      subtext: t.dashboard.status.storyCompleteSubtext,
      color: 'text-blue-400',
      cta: { label: t.dashboard.status.readAgain, href: `/story/${story.id}/chapter/1` },
    };
  } else if (isOnCooldown) {
    statusBanner = {
      icon: <Timer className="w-4 h-4" />,
      text: t.dashboard.status.nextChapterIn(formatCountdown(story.nextChapterAvailableAt!)),
      subtext: t.dashboard.status.cooldownSubtext,
      color: 'text-orange-400',
      cta: {
        label: t.dashboard.status.chapterLocked(story.currentChapter + 1),
        href: `/story/${story.id}/chapter/${story.currentChapter}`,
      },
      ctaDisabled: true,
    };
  } else {
    statusBanner = {
      icon: <Sparkles className="w-4 h-4" />,
      text: t.dashboard.status.nextReady,
      subtext: t.dashboard.status.nextReadySubtext,
      color: 'text-green-400',
      cta: {
        label: t.dashboard.status.readChapter(story.currentChapter + 1),
        href: `/story/${story.id}/chapter/${story.currentChapter + 1}`,
      },
    };
  }

  return (
    <Card className="bg-zinc-900/60 border-white/10">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle className="text-xl text-white mb-1">{story.title}</CardTitle>
            <Badge
              variant="outline"
              className={clsx('border text-xs', genreBadgeMap[story.genre])}
            >
              {genre?.emoji} {genreLabel}
            </Badge>
          </div>
          <Link href={`/story/${story.id}`}>
            <Button variant="ghost" size="sm" className="text-zinc-400 hover:text-white text-xs">
              {t.dashboard.overview}
            </Button>
          </Link>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Keywords */}
        <div className="flex flex-wrap gap-1.5">
          {story.keywords.map((kw) => (
            <span
              key={kw.id}
              className="text-xs px-2.5 py-0.5 bg-zinc-800/80 text-zinc-400 rounded-full border border-zinc-700/50"
            >
              {kw.label}
            </span>
          ))}
        </div>

        {/* Chapter progress */}
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-zinc-300 font-medium">
              {t.storyCard.chapterOf(story.currentChapter)}
            </span>
            <span className="text-zinc-500">{Math.round(progressPct)}%</span>
          </div>
          <div className="flex gap-1 mb-2">
            {Array.from({ length: 5 }, (_, i) => i + 1).map((num) => {
              const ch = story.chapters.find((c) => c.number === num);
              const isDone = ch?.feedback != null;
              const isCurrent = num === story.currentChapter && !isDone;
              return (
                <div
                  key={num}
                  className={clsx(
                    'flex-1 h-2 rounded-full transition-colors',
                    isDone
                      ? 'bg-purple-500'
                      : isCurrent
                        ? 'bg-purple-500/40 border border-purple-500/60'
                        : 'bg-zinc-800'
                  )}
                />
              );
            })}
          </div>
          <Progress value={progressPct} className="h-0 opacity-0" />
        </div>

        {/* Status banner */}
        <div className="flex items-start gap-3 bg-zinc-800/50 rounded-lg p-3">
          <span className={clsx('mt-0.5', statusBanner.color)}>{statusBanner.icon}</span>
          <div className="flex-1 min-w-0">
            <p className={clsx('text-sm font-medium', statusBanner.color)}>{statusBanner.text}</p>
            <p className="text-xs text-zinc-400 mt-0.5">{statusBanner.subtext}</p>
          </div>
        </div>

        {statusBanner.cta && (
          <Link href={statusBanner.cta.href}>
            <Button
              className={clsx(
                'w-full',
                statusBanner.ctaDisabled
                  ? 'bg-zinc-700 text-zinc-400 cursor-not-allowed hover:bg-zinc-700'
                  : 'bg-purple-600 hover:bg-purple-500 text-white'
              )}
              disabled={statusBanner.ctaDisabled}
            >
              {statusBanner.cta.label}
            </Button>
          </Link>
        )}
      </CardContent>
    </Card>
  );
}

export default async function DashboardPage() {
  const session = await auth();
  if (!session) redirect('/');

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
    <div className="space-y-8">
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
        <Card className="bg-gradient-to-br from-purple-900/30 to-zinc-900/60 border-purple-500/20">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center flex-shrink-0">
                <BookOpen className="w-6 h-6 text-purple-400" />
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-semibold text-white mb-1">
                  {t.dashboard.onboarding.title}
                </h2>
                <p className="text-zinc-400 text-sm leading-relaxed mb-4">
                  {t.dashboard.onboarding.desc}
                </p>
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
      )}

      {/* Active story */}
      {activeStory && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <h2 className="text-base font-semibold text-white">{t.dashboard.currentStory}</h2>
            <Badge className="bg-green-900/40 text-green-300 border-green-700/40 border text-xs">
              {t.dashboard.activeBadge}
            </Badge>
          </div>
          <ActiveStoryCard story={activeStory} />
        </div>
      )}

      {/* No active story but has history */}
      {!activeStory && !isNewUser && (
        <Card className="bg-zinc-900/60 border-white/10 border-dashed">
          <CardContent className="pt-6 text-center py-10">
            <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center mx-auto mb-3">
              <Plus className="w-5 h-5 text-zinc-400" />
            </div>
            <h3 className="text-base font-medium text-white mb-1">{t.dashboard.noActiveStory}</h3>
            <p className="text-zinc-400 text-sm mb-4">{t.dashboard.nextAdventure}</p>
            <Link href="/story/new">
              <Button className="bg-purple-600 hover:bg-purple-500 text-white">
                {t.dashboard.startNew}
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Recent completed */}
      {recentCompleted && (
        <div>
          <h2 className="text-base font-semibold text-white mb-3">{t.dashboard.recentCompleted}</h2>
          <Card className="bg-zinc-900/60 border-white/10">
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-sm font-medium text-white truncate">
                      {recentCompleted.title}
                    </h3>
                    <Badge
                      variant="outline"
                      className={clsx(
                        'text-xs border flex-shrink-0',
                        genreBadgeMap[recentCompleted.genre]
                      )}
                    >
                      {GENRES.find((g) => g.id === recentCompleted.genre)?.emoji}{' '}
                      {t.genres[recentCompleted.genre]?.label ??
                        GENRES.find((g) => g.id === recentCompleted.genre)?.label}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-zinc-400">
                    <span className="flex items-center gap-1">
                      <BookOpen className="w-3 h-3" />
                      {t.dashboard.chaptersCount}
                    </span>
                    <span className="flex items-center gap-1">
                      <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                      {(
                        recentCompleted.chapters
                          .filter((c) => c.feedback)
                          .reduce((s, c) => s + (c.feedback?.rating ?? 0), 0) /
                        recentCompleted.chapters.filter((c) => c.feedback).length
                      ).toFixed(1)}{' '}
                      {t.dashboard.avg}
                    </span>
                    {recentCompleted.completedAt && (
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(recentCompleted.completedAt).toLocaleDateString(
                          t.storyOverview.dateLocale
                        )}
                      </span>
                    )}
                  </div>
                </div>
                <Link href={`/story/${recentCompleted.id}`}>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-zinc-700 text-zinc-400 hover:text-white flex-shrink-0"
                  >
                    {t.dashboard.view}
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
