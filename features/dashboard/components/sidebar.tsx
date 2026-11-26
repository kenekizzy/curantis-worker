'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { logout } from '@/lib/api-client';
import { getErrorMessage } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth.store';
import { useProfileQuery } from '@/features/profile/hooks/use-profile';
import { DASHBOARD_NAV_ITEMS } from '../nav-items';
import { IconSettings, IconLogOut } from '@/components/shared/icons';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const isWorker = useAuthStore((s) => s.isWorker);
  const { data: profile } = useProfileQuery();
  const isPaused = !(profile?.isAvailable ?? true);

  const fullName = profile?.fullName ?? 'Your profile';
  const roleLabel = profile?.role === 'HW'? 'Healthcare Worker' : 'Healthcare Student';

  return (
    <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col border-r border-landing-border bg-landing-bg">
      <Link href="/" className="flex items-center gap-2 border-b border-landing-border px-5 py-5">
        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-landing-accent">
          <span className="h-3.5 w-3.5 rounded-sm border-2 border-landing-bg" />
        </span>
        <span className="text-sm font-semibold tracking-tight text-landing-ink">
          CareGiverNG <span className="text-landing-accent">Worker</span>
        </span>
      </Link>

      <Link href="/profile" className="flex items-center gap-3 border-b border-landing-border px-5 py-4 hover:bg-landing-bg-alt/60">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-landing-accent/15 text-sm font-semibold text-landing-accent">
          {getInitials(fullName)}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium text-landing-ink">{fullName}</span>
          <span className="block truncate text-xs text-landing-ink-soft">
            {roleLabel}
            {profile?.state ? ` · ${profile.state}` : ''}
          </span>
        </span>
      </Link>
      <div className="flex items-center gap-1.5 px-5 py-3 text-xs">
        <span className={`h-1.5 w-1.5 rounded-full ${isPaused ? 'bg-landing-ink-soft' : 'bg-emerald-500'}`} />
        <span className={isPaused ? 'text-landing-ink-soft' : 'text-emerald-600'}>{isPaused ? 'Paused' : 'Available for jobs'}</span>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-2">
        {DASHBOARD_NAV_ITEMS.map(({ href, label, Icon }) => {
          const isActive = href === '/dashboard' ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive ? 'bg-landing-accent/10 text-landing-accent' : 'text-landing-ink-soft hover:bg-landing-bg-alt hover:text-landing-ink'
              }`}
            >
              <Icon className="h-4.5 w-4.5" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-landing-border px-3 py-3">
        <span className="flex cursor-not-allowed items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-landing-ink-soft/50">
          <IconSettings className="h-4.5 w-4.5" />
          Settings
        </span>
        <button
          onClick={async () => {
            try {
              await logout();
            } catch (err) {
              toast.error(getErrorMessage(err, 'Signed out on this device, but the server session may still be active.'));
            } finally {
              router.push('/login');
            }
          }}
          className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-landing-ink-soft hover:bg-landing-bg-alt hover:text-landing-ink"
        >
          <IconLogOut className="h-4.5 w-4.5" />
          Log out
        </button>
      </div>
    </aside>
  );
}
