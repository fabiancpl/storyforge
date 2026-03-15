import Link from 'next/link';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { getAllStories } from '@/lib/queries/stories';
import { StoryCard } from '@/components/story/StoryCard';
import { Button } from '@/components/ui/button';
import { Plus, BookOpen } from 'lucide-react';
import { t } from '@/lib/i18n';

export default async function LibraryPage() {
  const session = await auth();
  if (!session) redirect('/');

  const stories = await getAllStories(session.user.id);

  const active = stories.filter((s) => s.status === 'active');
  const completed = stories.filter((s) => s.status === 'completed');
  const abandoned = stories.filter((s) => s.status === 'abandoned');

  if (stories.length === 0) {
    return (
      <div className="max-w-lg mx-auto text-center py-16">
        <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center mx-auto mb-4">
          <BookOpen className="w-7 h-7 text-zinc-500" />
        </div>
        <h1 className="text-xl font-bold text-white mb-2">{t.library.noStories}</h1>
        <p className="text-zinc-400 text-sm mb-6">{t.library.noStoriesSubtext}</p>
        <Link href="/story/new">
          <Button className="bg-purple-600 hover:bg-purple-500 text-white gap-2">
            <Plus className="w-4 h-4" />
            {t.library.startFirst}
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">{t.library.title}</h1>
          <p className="text-zinc-400 text-sm mt-0.5">{t.library.storiesTotal(stories.length)}</p>
        </div>
        <Link href="/story/new">
          <Button size="sm" className="bg-purple-600 hover:bg-purple-500 text-white gap-2">
            <Plus className="w-4 h-4" />
            {t.library.newStory}
          </Button>
        </Link>
      </div>

      {active.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-3">
            {t.library.sections.active}
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {active.map((story) => (
              <StoryCard key={story.id} story={story} />
            ))}
          </div>
        </section>
      )}

      {completed.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-3">
            {t.library.sections.completed}
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {completed.map((story) => (
              <StoryCard key={story.id} story={story} />
            ))}
          </div>
        </section>
      )}

      {abandoned.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-3">
            {t.library.sections.abandoned}
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {abandoned.map((story) => (
              <StoryCard key={story.id} story={story} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
