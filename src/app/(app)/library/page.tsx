import Link from 'next/link';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { getAllStories } from '@/lib/queries/stories';
import { StoryCard } from '@/components/story/StoryCard';
import { Button } from '@/components/ui/button';
import { Plus, BookOpen } from 'lucide-react';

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
        <h1 className="text-xl font-bold text-white mb-2">No stories yet</h1>
        <p className="text-zinc-400 text-sm mb-6">
          Your completed and active stories will appear here.
        </p>
        <Link href="/story/new">
          <Button className="bg-purple-600 hover:bg-purple-500 text-white gap-2">
            <Plus className="w-4 h-4" />
            Start your first story
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">My Stories</h1>
          <p className="text-zinc-400 text-sm mt-0.5">
            {stories.length} {stories.length === 1 ? 'story' : 'stories'} total
          </p>
        </div>
        <Link href="/story/new">
          <Button size="sm" className="bg-purple-600 hover:bg-purple-500 text-white gap-2">
            <Plus className="w-4 h-4" />
            New Story
          </Button>
        </Link>
      </div>

      {active.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-3">
            Active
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
            Completed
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
            Abandoned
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
