import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { AppLayout } from '@/components/layout/AppLayout';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';
import { BookOpen } from 'lucide-react';
import { t } from '@/lib/i18n';
import Link from 'next/link';

export default async function StoryLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  if (session) {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { phone: true },
    });
    return <AppLayout hasPhone={!!user?.phone}>{children}</AppLayout>;
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="h-14 border-b border-white/10 bg-background/80 backdrop-blur-sm flex items-center justify-between px-4 lg:px-6 sticky top-0 z-30">
        <Link href="/" className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-purple-400" />
          <span className="text-2xl font-extrabold text-white tracking-tight">{t.app.name}</span>
        </Link>
        <GoogleSignInButton callbackUrl="/api/auth/migrate" className="h-9 text-sm px-4" />
      </header>
      <main className="flex-1">
        <div className="max-w-5xl mx-auto px-4 py-6 pb-24 lg:px-8 lg:py-8 lg:pb-8">
          {children}
        </div>
      </main>
    </div>
  );
}
