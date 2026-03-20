import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { getAllStories } from '@/lib/queries/stories';
import { StoryCard } from '@/components/story/StoryCard';
import { BookOpen } from 'lucide-react';
import { t } from '@/lib/i18n';

export default async function LibraryPage() {
  const session = await auth();
  if (!session) redirect('/');

  const stories = await getAllStories(session.user.id);

  const sorted = [...stories].sort(
    (a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
  );

  if (sorted.length === 0) {
    return (
      <div className="max-w-lg mx-auto text-center py-16 min-h-[calc(100svh-11rem)] lg:min-h-0 flex flex-col items-center justify-center lg:block">
        <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center mx-auto mb-4">
          <BookOpen className="w-7 h-7 text-purple-400" />
        </div>
        <h1 className="text-xl font-bold text-white mb-2">{t.library.noStories}</h1>
        <p className="text-zinc-400 text-sm mb-6">{t.library.noStoriesSubtext}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight">{t.library.title}</h1>
        <p className="text-zinc-400 text-sm mt-0.5">{t.library.storiesTotal(sorted.length)}</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {sorted.map((story) => (
          <StoryCard key={story.id} story={story} />
        ))}
      </div>
    </div>
  );
}
