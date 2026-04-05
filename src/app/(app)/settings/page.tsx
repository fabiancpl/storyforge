import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { SettingsClient } from '@/components/settings/SettingsClient';
import { t } from '@/lib/i18n';

export default async function SettingsPage() {
  const session = await auth();
  if (!session) redirect('/');

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { name: true, phone: true },
  });

  return (
    <div className="max-w-lg space-y-6">
      <h1 className="text-2xl font-extrabold text-white tracking-tight">{t.settings.title}</h1>
      <SettingsClient
        initialName={user?.name ?? ''}
        initialPhone={user?.phone ?? ''}
      />
    </div>
  );
}
