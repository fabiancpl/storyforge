'use client';

import { useRouter } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { LogOut, BookOpen, Settings } from 'lucide-react';
import { t } from '@/lib/i18n';
import Link from 'next/link';

export function Header() {
  const { data: session } = useSession();
  const router = useRouter();
  const user = session?.user;

  if (!user) return null;

  const initials =
    user.name
      ?.split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase() ?? '?';

  return (
    <header className="h-14 border-b border-white/10 bg-background/80 backdrop-blur-sm flex items-center justify-between px-4 lg:px-6 sticky top-0 z-30">
      <Link href="/dashboard" className="flex items-center gap-2">
        <BookOpen className="w-5 h-5 text-purple-400" />
        <span className="text-2xl font-extrabold text-white tracking-tight">{t.app.name}</span>
      </Link>

      <div className="ml-auto">
        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-2 rounded-full hover:opacity-80 transition-opacity focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-zinc-950 cursor-pointer">
            <Avatar className="w-8 h-8">
              <AvatarImage src={user.image ?? undefined} alt={user.name ?? ''} />
              <AvatarFallback className="bg-purple-700 text-white text-xs">{initials}</AvatarFallback>
            </Avatar>
            <span className="hidden sm:block text-sm text-zinc-300">{user.name}</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="bg-zinc-900 border-white/10 text-white w-48">
            <div className="px-2 py-1.5">
              <p className="text-sm font-medium">{user.name}</p>
              <p className="text-xs text-zinc-400">{user.email}</p>
            </div>
            <DropdownMenuSeparator className="bg-white/10" />
            <DropdownMenuItem
              onClick={() => router.push('/settings')}
              className="cursor-pointer"
            >
              <Settings className="w-4 h-4 mr-2" />
              {t.nav.settings}
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-white/10" />
            <DropdownMenuItem
              onClick={() => signOut({ callbackUrl: '/' })}
              className="text-red-400 hover:text-red-300 hover:bg-red-900/20 cursor-pointer"
            >
              <LogOut className="w-4 h-4 mr-2" />
              {t.nav.signOut}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
