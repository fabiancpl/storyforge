'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/lib/mock-store';
import { AppLayout } from '@/components/layout/AppLayout';

export default function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  const { state } = useAppStore();
  const router = useRouter();

  useEffect(() => {
    if (state._hydrated && !state.currentUser) {
      router.push('/');
    }
  }, [state._hydrated, state.currentUser, router]);

  if (!state._hydrated) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!state.currentUser) return null;

  return <AppLayout>{children}</AppLayout>;
}
