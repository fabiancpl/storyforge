import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { getActiveStory } from '@/lib/queries/stories';
import { NewStoryWizard } from '@/components/story/NewStoryWizard';

export default async function NewStoryPage() {
  const session = await auth();
  if (!session) redirect('/');

  const activeStory = await getActiveStory(session.user.id);

  return <NewStoryWizard hasActiveStory={activeStory !== null} />;
}
