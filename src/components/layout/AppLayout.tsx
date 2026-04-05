'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Header } from './Header';
import { LayoutDashboard, Library, Plus } from 'lucide-react';
import { clsx } from 'clsx';
import { t } from '@/lib/i18n';
import { PhoneOptInModal } from '@/components/settings/PhoneOptInModal';

interface AppLayoutProps {
  children: React.ReactNode;
  hasPhone: boolean;
}

export function AppLayout({ children, hasPhone }: AppLayoutProps) {
  const pathname = usePathname();

  const navItems = [
    { href: '/dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
    { href: '/library', label: t.nav.library, icon: Library },
  ];

  return (
    <div className="h-screen bg-background text-foreground flex flex-col overflow-hidden">
      <Header />

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar (desktop only) */}
        <aside className="hidden lg:flex flex-col w-64 bg-zinc-900 border-r border-white/10">
          <nav className="flex-1 px-3 py-4 space-y-1">
            {navItems.map(({ href, label, icon: Icon }) => {
              const isActive = pathname === href || pathname.startsWith(href + '/');
              return (
                <Link
                  key={href}
                  href={href}
                  className={clsx(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-purple-600/20 text-purple-300 border border-purple-500/30'
                      : 'text-zinc-400 hover:text-white hover:bg-white/5'
                  )}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  {label}
                </Link>
              );
            })}

            <Link
              href="/story/new"
              className={clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors mt-2',
                pathname === '/story/new'
                  ? 'bg-purple-600/20 text-purple-300 border border-purple-500/30'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              )}
            >
              <Plus className="w-4 h-4 flex-shrink-0" />
              {t.nav.newStory}
            </Link>
          </nav>
        </aside>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto min-h-0">
          <div className="max-w-5xl mx-auto px-4 py-6 pb-24 lg:px-8 lg:py-8 lg:pb-8">
            {children}
          </div>
        </main>

        <PhoneOptInModal hasPhone={hasPhone} />
      </div>

      {/* Mobile bottom nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-zinc-900/95 backdrop-blur-md border-t border-white/10 flex safe-area-inset-bottom">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href || pathname.startsWith(href + '/');
          return (
            <Link
              key={href}
              href={href}
              className={clsx(
                'flex-1 flex flex-col items-center gap-1 py-3 min-h-[60px] justify-center text-xs font-medium transition-colors',
                isActive ? 'text-purple-400' : 'text-zinc-500 active:text-white'
              )}
            >
              <Icon className="w-5 h-5" />
              {label}
            </Link>
          );
        })}
        <Link
          href="/story/new"
          className={clsx(
            'flex-1 flex flex-col items-center gap-1 py-3 min-h-[60px] justify-center text-xs font-medium transition-colors',
            pathname === '/story/new' ? 'text-purple-400' : 'text-zinc-500 active:text-white'
          )}
        >
          <Plus className="w-5 h-5" />
          {t.nav.newShort}
        </Link>
      </nav>
    </div>
  );
}
