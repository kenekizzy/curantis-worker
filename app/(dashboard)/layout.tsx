'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth.store';
import { useSessionRehydrate } from '@/features/auth/hooks/use-session-rehydrate';
import { Sidebar } from '@/features/dashboard/components/sidebar';
import { Topbar } from '@/features/dashboard/components/topbar';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const isReady = useSessionRehydrate();
  const accessToken = useAuthStore((s) => s.accessToken);

  useEffect(() => {
    if (isReady && !accessToken) router.replace('/login');
  }, [isReady, accessToken, router]);

  if (!isReady || !accessToken) return null;

  return (
    <div className="landing-page flex min-h-screen bg-landing-bg text-landing-ink">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="flex-1 px-8 py-6">{children}</main>
      </div>
    </div>
  );
}
