'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { Header } from './Header';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { BookOpen, LayoutDashboard, Library, LogOut, Plus } from 'lucide-react';
import { clsx } from 'clsx';
import { t } from '@/lib/i18n';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  const { data: session } = useSession();
  const user = session?.user;

  const navItems = [
    { href: '/dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
    { href: '/library', label: t.nav.library, icon: Library },
  ];

  const initials =
    user?.name
      ?.split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase() ?? '?';

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Header onToggleSidebar={() => setSidebarOpen((v) => !v)} />

      <div className="flex flex-1 overflow-hidden">
        {/* Mobile sidebar overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/60 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside
          className={clsx(
            'fixed left-0 top-14 bottom-0 z-50 w-64 bg-zinc-900 border-r border-white/10 flex flex-col transition-transform duration-200 lg:translate-x-0 lg:static lg:z-auto lg:top-0',
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          )}
        >
          {/* Logo (desktop) */}
          <div className="hidden lg:flex items-center gap-2 px-6 py-5 border-b border-white/10">
            <BookOpen className="w-6 h-6 text-purple-400" />
            <span className="font-bold text-xl text-white tracking-tight">{t.app.name}</span>
          </div>

          {/* Nav */}
          <nav className="flex-1 px-3 py-4 space-y-1">
            {navItems.map(({ href, label, icon: Icon }) => {
              const isActive = pathname === href || pathname.startsWith(href + '/');
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setSidebarOpen(false)}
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
              onClick={() => setSidebarOpen(false)}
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

          {/* User section */}
          {user && (
            <div className="border-t border-white/10 p-4">
              <div className="flex items-center gap-3 mb-3">
                <Avatar className="w-9 h-9 flex-shrink-0">
                  <AvatarImage src={user.image ?? undefined} alt={user.name ?? ''} />
                  <AvatarFallback className="bg-purple-700 text-white text-xs">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-white truncate">{user.name}</p>
                  <p className="text-xs text-zinc-400 truncate">{user.email}</p>
                </div>
              </div>
              <button
                onClick={() => signOut({ callbackUrl: '/' })}
                className="flex items-center gap-2 text-xs text-zinc-400 hover:text-red-400 transition-colors w-full"
              >
                <LogOut className="w-3.5 h-3.5" />
                {t.nav.signOut}
              </button>
            </div>
          )}
        </aside>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto min-h-0">
          <div className="max-w-5xl mx-auto px-4 py-6 pb-24 lg:px-8 lg:py-8 lg:pb-8">
            {children}
          </div>
        </main>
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
